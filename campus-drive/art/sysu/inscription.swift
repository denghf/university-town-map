// Render the two complete arch inscriptions into planar outlines.
// The game ships the arranged relief, and has no dependency on CoreText.
import Foundation
import CoreText

let font = CTFontCreateWithName("STKaitiTC-Bold" as CFString, 1024, nil)
let masks = [
    ("學大山中立國","中華民國二十四年二月一日"),
    ("平治齊修正誠致格","中華民國二十四年春")
]
typealias Loop = [[Double]]
func outlines(_ character: Character, x: Double, y: Double, w:Double, h:Double) -> [Loop] {
    let code = Array(String(character).utf16)
    var id: CGGlyph = 0
    precondition(code.count == 1 && CTFontGetGlyphsForCharacters(font,code,&id,1))
    let path = CTFontCreatePathForGlyph(font,id,nil)!
    let box = path.boundingBoxOfPath
    let width = max(827.0,box.width), height = max(848.0,box.height)
    var rings:[Loop] = []
    var ring:Loop = []
    var last = CGPoint.zero
    func put(_ p:CGPoint) {
        ring.append([x+w*(p.x-box.midX)/width,y+h*(p.y-box.midY)/height])
        last=p
    }
    func end(){
        if ring.count>2{rings.append(ring)}
        ring=[]
    }
    path.applyWithBlock { data in
        let e=data.pointee, p=e.points, a=last
        switch e.type {
        case .moveToPoint: end(); put(p[0])
        case .addLineToPoint: put(p[0])
        case .addQuadCurveToPoint:
            for j in 1...7 {
                let t=Double(j)/7.0, k=1.0-t
                func lerp(_ u:Double,_ v:Double,_ w:Double)->Double { k*k*u+2*k*t*v+t*t*w }
                put(CGPoint(x:lerp(a.x,p[0].x,p[1].x),y:lerp(a.y,p[0].y,p[1].y)))
            }
        case .addCurveToPoint:
            for j in 1...9 {
                let t=Double(j)/9.0, k=1.0-t
                func lerp(_ u:Double,_ v:Double,_ w:Double,_ d:Double)->Double {
                    k*k*k*u+3*k*k*t*v+3*k*t*t*w+t*t*t*d
                }
                put(CGPoint(x:lerp(a.x,p[0].x,p[1].x,p[2].x),y:lerp(a.y,p[0].y,p[1].y,p[2].y)))
            }
        case .closeSubpath: end()
        @unknown default:fatalError("Unexpected path element")
        }
    }
    end()
    return rings
}
var sheet:[[[Loop]]] = []
for (words,year) in masks {
    var layer:[[Loop]]=[]
    let pitch=4.048/Double(words.count)
    for (i,c) in words.enumerated(){
        let tall:Double = words.count==6 ? 0.789 : 0.655
        layer.append(outlines(c,x:(Double(i)+0.5)*pitch-2.024,y:0.013,w:pitch*0.933,h:tall))
    }
    for (sign,line) in [(-1.0,"鄒魯敬書"),(1.0,year)] {
        let advance=sign<0 ? 0.145 : 0.111
        for (j,c) in line.enumerated() {
            layer.append(outlines(c,x:sign*2.177,y:(0.5*Double(line.count-1)-Double(j))*advance,w:advance*0.914,h:advance*0.902))
        }
    }
    sheet.append(layer)
}
FileHandle.standardOutput.write(try! JSONSerialization.data(withJSONObject:sheet))
