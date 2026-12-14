import Foundation
import Vision
import AppKit
import CoreImage

// 用法: swift scripts/extract-25d-vision.swift <panels_dir>
// 扫描 <panels_dir> 下所有 p*.jpg（自动跳过 *_bg.jpg），调用 macOS Vision 提取前景实例遮罩，
// 仅保留前景占比 0.07..0.86 的图，通过 ffmpeg 转为 fg_<name>.webp 存入同一目录。

let args = CommandLine.arguments
let dir = args.count > 1 ? args[1] : FileManager.default.currentDirectoryPath + "/assets/panels"
let fm = FileManager.default
guard let items = try? fm.contentsOfDirectory(atPath: dir) else {
    fputs("ERR: cannot list directory \(dir)\n", stderr)
    exit(1)
}

let jpgs = items
    .filter { $0.hasPrefix("p") && $0.hasSuffix(".jpg") && !$0.hasSuffix("_bg.jpg") }
    .sorted()

let tmpDir = NSTemporaryDirectory() + "vision_fg_\(UUID().uuidString)"
try fm.createDirectory(atPath: tmpDir, withIntermediateDirectories: true)
defer { try? fm.removeItem(atPath: tmpDir) }

let ctx = CIContext()
var okCount = 0

for file in jpgs {
    let name = String(file.dropLast(4))
    let inUrl = URL(fileURLWithPath: "\(dir)/\(file)")
    guard let ciIn = CIImage(contentsOf: inUrl) else {
        print("SKIP_LOAD \(name)")
        continue
    }
    let handler = VNImageRequestHandler(ciImage: ciIn, options: [:])
    let req = VNGenerateForegroundInstanceMaskRequest()
    do {
        try handler.perform([req])
        guard let obs = req.results?.first, !obs.allInstances.isEmpty else {
            print("NO_MASK \(name)")
            continue
        }
        let pb = try obs.generateMaskedImage(ofInstances: obs.allInstances, from: handler, croppedToInstancesExtent: false)
        CVPixelBufferLockBaseAddress(pb, .readOnly)
        let w = CVPixelBufferGetWidth(pb)
        let h = CVPixelBufferGetHeight(pb)
        let bpr = CVPixelBufferGetBytesPerRow(pb)
        var nonZero = 0
        let total = w * h
        if let base = CVPixelBufferGetBaseAddress(pb) {
            let ptr = base.assumingMemoryBound(to: UInt8.self)
            for y in stride(from: 0, to: h, by: 4) {
                let row = ptr + y * bpr
                for x in stride(from: 0, to: w, by: 4) {
                    if row[x * 4 + 3] > 24 { nonZero += 1 }
                }
            }
        }
        CVPixelBufferUnlockBaseAddress(pb, .readOnly)
        let ratio = Double(nonZero * 16) / Double(max(1, total))
        if ratio < 0.07 || ratio > 0.86 {
            print(String(format: "SKIP_RATIO %@ %.3f", name, ratio))
            continue
        }
        let ciOut = CIImage(cvPixelBuffer: pb)
        guard let cg = ctx.createCGImage(ciOut, from: ciOut.extent) else { continue }
        let rep = NSBitmapImageRep(cgImage: cg)
        if let pngData = rep.representation(using: .png, properties: [:]) {
            let tmpPng = "\(tmpDir)/fg_\(name).png"
            let outWebp = "\(dir)/fg_\(name).webp"
            try pngData.write(to: URL(fileURLWithPath: tmpPng))
            let proc = Process()
            proc.executableURL = URL(fileURLWithPath: "/usr/bin/env")
            proc.arguments = ["ffmpeg", "-y", "-v", "error", "-i", tmpPng, "-c:v", "libwebp", "-lossless", "0", "-q:v", "88", "-compression_level", "4", outWebp]
            try proc.run()
            proc.waitUntilExit()
            if proc.terminationStatus == 0 {
                okCount += 1
                print(String(format: "OK %@ -> fg_%@.webp (ratio=%.3f)", name, name, ratio))
            } else {
                print("FFMPEG_ERR \(name)")
            }
        }
    } catch {
        print("ERR \(name): \(error)")
    }
}
print("VISION_25D_DONE ok=\(okCount)/\(jpgs.count)")
