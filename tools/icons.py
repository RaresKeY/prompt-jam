"""Draw the app icon on a 32-pixel grid, with room for platform masks."""
from pathlib import Path
import struct
import zlib

def chunk(tag, data):
    return struct.pack('>I',len(data))+tag+data+struct.pack('>I',zlib.crc32(tag+data))

def icon(size, compact):
    bg = '271d48'
    cells=[[bg]*32 for _ in range(32)]
    def box(x,y,w,h,tint):
        for row in cells[y:y+h]:
            row[x:x+w]=[tint]*w
    def panel(x,y,w,h,tint):
        box(x+1,y,w-2,h,tint)
        box(x,y+1,w,h-2,tint)

    panel(4,6,24,21,'160f2d')
    panel(5,5,22,20,'bd759b')
    panel(5,5,22,18,'f2b099')
    panel(6,5,20,16,'ffdda9')
    panel(7,7,18,14,'8c5985')
    panel(7,8,18,13,'18295a')
    for x in [11,19]:
        box(x,11,2,4,'5affa8')
        box(x-1,16,2,1,'ff89a1')
    box(14,16,4,1,'61ffcc')
    box(15,17,2,1,'61ffcc')
    box(9,9,2,1,'93c7ff')
    box(16,22,5,1,'965a80')
    box(23,21,2,2,'43f6b1')
    box(9,25,14,2,'b781a4')
    box(7,26,18,1,'e1a491')
    for x,y,r in [(25,6,3),(6,23,2)]:
        for i in range(-r,r+1):
            n=max(0,r-abs(i)*2)
            box(x-n,y+i,2*n+1,1,'ffcf46')
        box(x-1,y,3,1,'fff4a8')
        box(x,y-1,1,3,'fff4a8')
    def axis(p):
        return p*32//size if not compact else p*40//size-4
    def color(x,y):
        return bytes.fromhex(cells[y][x] if 0<=x<32 and 0<=y<32 else bg)
    raw=b''.join(b'\0'+b''.join(color(axis(x),axis(y)) for x in range(size)) for y in range(size))
    return (b'\x89PNG\r\n\x1a\n'+chunk(b'IHDR',struct.pack('>IIBBBBB',size,size,8,2,0,0,0))
            +chunk(b'IDAT',zlib.compress(raw,9))+chunk(b'IEND',b''))

if __name__=='__main__':
    for dim in [180,192,512]:
        Path(f'icon-{dim}.png').write_bytes(icon(dim,False))
    Path('maskable-512.png').write_bytes(icon(512,True))
