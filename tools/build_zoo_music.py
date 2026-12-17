"""Build the bundled mono scores on Windows. Requires numpy, scipy, FFmpeg and SAPI.
Run from the project root: python tools/build_zoo_music.py [ffmpeg_path]
Timing in seconds matches Zoo's 0/8/20 acts and the contacts in zooWild.js.
"""
import json
import subprocess
import sys
from pathlib import Path
import numpy as np
from scipy.io import wavfile
from scipy.signal import resample_poly

FF = sys.argv[1] if len(sys.argv) > 1 else 'ffmpeg'
HZ = 24000
OUT = Path('sounds/zoo-v1')
WORK = Path('test-results/zoo-mix')
OUT.mkdir(parents=True, exist_ok=True)
WORK.mkdir(parents=True, exist_ok=True)
# First line, middle, finale, curtain call. The name in English falls between acts.
SCRIPT = {
    'crocodile': ('水面上，谁露出了两只眼睛？','看准小铃铛，准备，跳！','金铃铛升高啦！再来一次！','水花里，又冒出了一双眼睛！'),
    'turtle': ('小乌龟，慢慢爬上木头。','蝴蝶飞来了！咦，脑袋呢？','别害怕，伸出小脑袋。','瞧，蝴蝶停在鼻尖上啦！'),
    'eel': ('夜色里，谁在河底扭来扭去？','点亮字母灯！','三盏灯，一起亮！','跟着电光，摇一摇！'),
    'dolphin': ('小海豚，甩甩尾巴，加速！','准备好，穿过泡泡环！','最后一圈，跳得再高一点！','听，海豚在跟你打招呼！'),
    'otter': ('小海獭，抱着什么宝贝呀？','拿起石头，敲一下！','贝壳开啦！快接住！','珍珠，稳稳地停在鼻子上！'),
    'peacock': ('小孔雀，抖抖头顶的小扇子。','尾巴像扇子，慢慢打开。','从左到右，羽毛在发光！','谢谢大家，鞠个躬！'),
    'octopus': ('小章鱼，试试你的鼓吧！','左边，右边，跟上节拍！','三面鼓，一起敲！','准备，最后一拍！'),
    'archerfish': ('哪颗星星，会先掉下来呢？','第一颗，瞄准！','还有一颗金星星！','哇！下起星星雨啦！'),
    'chameleon': ('跟着小飞虫，转转眼睛。','小小魔术师，换件蓝衣服！','嘘，看它的长舌头！','卷起尾巴，变回绿色！'),
    'elephant': ('大象伸出长鼻子，吸一口水。','喷泉开啦！一层，又一层！','看，水雾里有一道彩虹！','给小象鼓鼓掌吧！'),
    'giraffe': ('长颈鹿，快看那只蝴蝶！','穿过花丛，追上它！','放轻脚步，让蝴蝶停下来。','它落在鼻尖上了！'),
    'monkey': ('小猴子，伸手抓住树藤！','荡过去，香蕉就在前面！','翻个身，跟大家挥挥手！','小猴子，真灵活！'),
    'panda': ('熊猫抱着竹竿，挥一挥。','往左滚，再往右滚。','踢踢腿，挥挥小爪子！','你也来打个招呼吧！'),
    'penguin': ('小企鹅，摇摇摆摆热热身。','趴下来，贴着冰面滑出去！','在雪花里，翻个跟头！','小企鹅，滑得真快！'),
    'parrot': ('小鹦鹉，张开彩色的翅膀。','飞过一个圈，再穿过一个圈！','转个弯，准备回到树枝上。','漂亮的飞行！'),
    'kangaroo': ('袋鼠妈妈的口袋里，谁在探头？','数一数，跳过几朵花？','宝宝和妈妈，一起来跳舞！','跟着它们摇一摇！'),
    'snake': ('看，萤火虫亮起来了。','小蛇，跟着亮光，弯弯绕绕！','盘起尾巴，跳一支舞。','晚安，小小萤火虫。'),
    'lion': ('狮子大王，跳上了大石头！','看准星星球，扑过去！','听，狮子大王的吼声！','给狮子大王鼓鼓掌吧！'),
}
FEED = {
    'crocodile': ('张大嘴巴，接住小鱼！', [(2.5,'snap'),(2.62,'splash')]),
    'turtle': ('一口一口，吃菜叶。', [(1.7,'crunch'),(2.5,'crunch'),(3.3,'crunch')]),
    'eel': ('扭一扭，追上小虾！', [(1.6,'zip'),(2.7,'pop')]),
    'dolphin': ('把鱼顶起来，接住！', [(1.6,'pop'),(3.2,'snap'),(3.7,'splash')]),
    'otter': ('敲开贝壳，尝尝鲜！', [(1.35,'tap'),(2,'tap'),(3.4,'crunch')]),
    'peacock': ('低下头，啄谷粒。', [(1.4,'tap'),(2.25,'tap'),(3.1,'tap')]),
    'octopus': ('伸长手臂，卷住小虾！', [(1.8,'pop'),(3.3,'crunch')]),
    'archerfish': ('喷出水柱，接住小虫！', [(1.7,'jet'),(2.05,'pop'),(2.95,'snap')]),
    'chameleon': ('看准小虫，伸舌头！', [(2.25,'zip'),(2.65,'snap')]),
}
EXTRA = {
    'eel': [(10,'E'), (14,'E'), (18,'L')],
    'chameleon': [(14,'再换一件，粉红色！')],
    'otter': [(12,'再一下！'), (16,'第三下！')],
    'archerfish': [(12,'第二颗！'),(16,'第三颗！')],
}
# Identical drum contacts are used by the canvas animation.
DRUMS = [[2,0],[4,2],[6,1]] + [[8+i/2,[0,2,1,2,0,1,2,1][i%8]] for i in range(24)]
DRUMS += [[t,j] for t in (21.5,23,24.5,28.5) for j in range(3)]
DRUMS += [[25+i/4,i%3] for i in range(8)]
EVENTS = {
    'crocodile': [(t+d,a) for t in (11,17,24) for d,a in [(-1,'splash'),(0,'bell'),(1,'splash')]],
    'dolphin': [(t+d,a) for t in (11,17,24) for d,a in [(-1.52,'splash'),(0,'ring'),(1.1,'splash')]]+[(28,'whistle')],
    'turtle': [(9.5,'pop'),(15.5,'pop'),(24,'ring')],
    'eel': [(t,'spark') for t in (10,14,18,22,24,26,28)],
    'peacock': [(8.5,'rustle'),(13,'rustle'),(17,'rustle')]+[(20.25+i*.25,'glint') for i in range(19)],
    'archerfish': [(t+d,a) for t in (10,14,18,23) for d,a in [(0,'jet'),(.36,'bell'),(1.12,'splash')]],
    'otter': [(10,'tap'),(14,'tap'),(18,'tap'),(21,'ring'),(24,'pop'),(24.5,'pop')],
    'chameleon': [(9.5,'ring'),(15,'ring'),(23,'zip'),(23.4,'snap'),(27,'ring')],
    'octopus': [(t,'drum'+str(j)) for t,j in DRUMS],
}
SAPI = """
$ErrorActionPreference='Stop'
Add-Type -AssemblyName System.Speech
$engine=[System.Speech.Synthesis.SpeechSynthesizer]::new()
try {
  foreach ($item in (Get-Content -Encoding UTF8 -Raw 'test-results/zoo-mix/lines.json' | ConvertFrom-Json)) {
    $engine.SelectVoice($item.voice)
    $engine.Rate=$item.rate
    $engine.SetOutputToWaveFile([IO.Path]::GetFullPath($item.path))
    $engine.Speak($item.line)
    $engine.SetOutputToNull()
  }
} finally { $engine.Dispose() }
"""


def narrations():
    jobs, lines = [], {}
    for name, (intro, middle, ending, last) in SCRIPT.items():
        lines[name] = [(.35,intro),(4.7,{'archerfish':'Archerfish','eel':'Electric eel','otter':'Sea otter'}.get(name,name)),
                       (8.05,middle),(20.05,ending),(25.35,last)] + EXTRA.get(name,[])
    for name, (line, _) in FEED.items():
        lines[name+'-feed'] = [(.16,line)]
    for name, items in lines.items():
        for i,(start, line) in enumerate(items):
            path = WORK / f'{name}-{i}.wav'
            jobs.append(dict(voice='Microsoft Zira Desktop' if line.isascii() else 'Microsoft Yaoyao',
                             rate=-1 if line.isascii() else 1, path=str(path), line=line))
            items[i] = (start,path)
    (WORK/'lines.json').write_text(json.dumps(jobs,ensure_ascii=False),encoding='utf8')
    subprocess.run(['pwsh','-NoProfile','-Command',SAPI],check=True)
    return lines


def mix(name, index, lines, events, duration):
    rng = np.random.default_rng(index)
    music = np.zeros(HZ*duration)
    voice, effects = music.copy(), music.copy()
    duck = np.ones_like(music)
    key = [60,65,57,62,60,67,55,62,64][index%9]
    scale = [0,2,4,7,9]
    beat = [.5,2/3,.5,.4,.5,2/3,.5,.4,.5][index%9]
    melody = [0,2,4,5,3,1,2,0] if index%2 else [0,1,3,2,5,4,2,1]
    melody = np.roll(melody,index%7)

    def hz(n):
        return 440*2**((key + scale[n%5] + 12*(n//5)-69)/12)

    def add(track, start, data):
        a = round(start*HZ)
        if a < len(track):
            track[a:a+len(data)] += data[:len(track)-a]

    def note(track, at, freq, size, vol, bend=0, tone=2):
        t = np.arange(round(size*HZ))/HZ
        phase = 2*np.pi*(freq*t + bend*(1-np.exp(-t*14))/14)
        env = np.minimum(t*190,1)*np.exp(-t*4/size)*(1-t/size)
        wave = np.sin(phase)+.28*np.sin(phase*tone)+.09*np.sin(phase*3.01)
        add(track,at,wave*env*vol)

    def noise(at, size, vol, width=6):
        t = np.arange(round(size*HZ))/HZ
        sound = np.convolve(rng.normal(size=len(t)), np.ones(width)/np.sqrt(width), mode='same')
        add(effects,at,vol*sound*np.sin(np.pi*(t/size)**.52)**2)

    for at, path in lines:
        rate, signal = wavfile.read(path)
        signal = signal.astype(float)
        signal /= np.max(np.abs(signal))
        hot = np.where(abs(signal)>.015)[0]
        signal = resample_poly(signal[max(0,hot[0]-500):hot[-1]+1100],HZ,rate)
        if at+len(signal)/HZ > duration-.12:
            raise ValueError(path)
        add(voice,at,.58*np.tanh(signal*2.45))
        a,b = round(at*HZ),round(at*HZ)+len(signal)
        if np.any(duck[a:b]<.41):
            raise ValueError(f'overlapping lines {path}')
        duck[a:b] = .4
        for edge, direction in [(a,-1),(b,1)]:
            idx = np.clip(edge+direction*np.arange(HZ//6),0,len(duck)-1)
            duck[idx] = np.minimum(duck[idx],np.linspace(.4,1,len(idx)))

    # Introduce bass, syncopation and then a higher answering phrase in the three acts.
    for part,(start,end) in enumerate([(0,8),(8,20),(20,29)] if duration==30 else [(0,4)]):
        for i,t in enumerate(np.arange(start,end-.06,beat)):
            base = [0,-2,-3,-1][(i//4+part)%4]
            degree = int(melody[i%8])+base+(2 if part==2 else 0)
            if i%2==0:
                note(music,t,hz(base-5),beat*2.6,.122)
                note(music,t+.055,hz(base+2),beat*2.4,.05)
            if i%4!=3 or part:
                note(music,t,hz(degree),beat*1.9,.102,tone=[2,3,2.02][index%3])
                note(music,t+.185,hz(degree),.46,.025)
            if part and i%2:
                note(music,t+beat/2,hz(degree+2),.35,.062)
            if name!='octopus' and part:
                note(music,t,80 if i%2==0 else 210,.22,.076,90)
    for j,degree in enumerate([0,2,3,5]):
        note(music,duration-1+j*.105,hz(degree),1,.11)

    for at,kind in events:
        if kind.startswith('drum'):
            freq = [155,99,231][int(kind[-1])]
            note(effects,at,freq,.52,.31,1.6*freq)
            noise(at,.08,.052)
        elif kind in ('bell','ring','glint'):
            for j in range({'bell':2,'ring':5,'glint':1}[kind]):
                n = (int((at-20)*4)%10 if kind=='glint' else 5+j)
                note(effects,at+j*.073,hz(n+3),.94,.16 if kind!='glint' else .105,tone=2.71)
        elif kind in ('splash','jet','rustle'):
            noise(at,.86 if kind!='jet' else .29,.049,11)
            if kind!='rustle':
                for j in range(6):
                    note(effects,at+j*.065,rng.uniform(540,940),.14,.058,-330)
        elif kind in ('pop','tap','snap','crunch'):
            note(effects,at,334 if kind=='tap' else 515,.24,.24,-290 if kind=='pop' else 244)
            if kind!='pop':
                noise(at,.11,.078,3)
            if kind=='crunch':
                noise(at+.14,.12,.055,4)
        elif kind=='spark':
            for j in range(8):
                note(effects,at+j*.046,hz(j+4),.155,.12,360*(-1)**j)
        elif kind in ('whistle','zip'):
            note(effects,at,1350,.40,.16,-1040)
            if kind=='whistle':
                note(effects,at+.32,1760,.47,.13,-740)
    master = np.tanh(voice*1.22+music*duck+effects*(.55+duck*.45))*.95
    master[-HZ//4:] *= np.linspace(1,0,HZ//4)
    subprocess.run([FF,'-loglevel','error','-y','-f','f32le','-ar',str(HZ),'-ac','1','-i','pipe:0',
                    '-c:a','libmp3lame','-b:a','64k',str(OUT/(name+'.mp3'))],input=master.astype('<f4').tobytes(),check=True)


if __name__ == '__main__':
    narration = narrations()
    for idx, animal in enumerate(SCRIPT):
        mix(animal,idx,narration[animal],EVENTS.get(animal,[]),30)
        if animal in FEED:
            mix(animal+'-feed',idx,narration[animal+'-feed'],FEED[animal][1],5)
    print('Built',len(narration),'soundtracks')
