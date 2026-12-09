# -*- coding: utf-8 -*-
"""05 설명 슬라이드(PPTX) 생성 → 캔바로 가져오기용. 좌표는 1920x1080 px 기준.
사용: python build_deck.py 05-slides.pptx
"""
import sys
from pptx import Presentation
from pptx.util import Emu, Pt
from pptx.dml.color import RGBColor
from pptx.enum.shapes import MSO_SHAPE
from pptx.enum.text import PP_ALIGN, MSO_ANCHOR

PX = 6350
def px(v): return Emu(int(v * PX))
def rgb(h): h = h.lstrip('#'); return RGBColor(int(h[:2], 16), int(h[2:4], 16), int(h[4:], 16))

INK, GREEN, DARK, YEL, PAPER = '#173126', '#1F5E46', '#14291F', '#F4C21B', '#F3F5F0'
MUTED, LINE, SOFT, SOFTY, WHITE, CODEBG = '#5B6B63', '#D6DED4', '#E3EDE5', '#FFF3C4', '#FFFFFF', '#112219'
KR, MONO = 'Noto Sans KR', 'Roboto Mono'

prs = Presentation()
prs.slide_width, prs.slide_height = px(1920), px(1080)
BLANK = prs.slide_layouts[6]


def bg(s, color):
    f = s.background.fill; f.solid(); f.fore_color.rgb = rgb(color)


def box(s, x, y, w, h, fill=None, line=None, r=0.06, lw=2, shape=MSO_SHAPE.ROUNDED_RECTANGLE):
    sh = s.shapes.add_shape(shape if r else MSO_SHAPE.RECTANGLE, px(x), px(y), px(w), px(h))
    if r and shape == MSO_SHAPE.ROUNDED_RECTANGLE: sh.adjustments[0] = r
    if fill: sh.fill.solid(); sh.fill.fore_color.rgb = rgb(fill)
    else: sh.fill.background()
    if line: sh.line.color.rgb = rgb(line); sh.line.width = Pt(lw)
    else: sh.line.fill.background()
    sh.shadow.inherit = False
    return sh


def text(s, x, y, w, h, runs, size=32, color=INK, bold=False, font=KR, align='l', anchor='t', lh=1.25, sp=0):
    """runs: str | list of paragraphs; paragraph = str | list of (text, {opts})"""
    tb = s.shapes.add_textbox(px(x), px(y), px(w), px(h))
    tf = tb.text_frame; tf.word_wrap = True
    for m in ('margin_left', 'margin_right', 'margin_top', 'margin_bottom'): setattr(tf, m, 0)
    tf.vertical_anchor = {'t': MSO_ANCHOR.TOP, 'm': MSO_ANCHOR.MIDDLE, 'b': MSO_ANCHOR.BOTTOM}[anchor]
    paras = runs if isinstance(runs, list) else [runs]
    for i, p in enumerate(paras):
        para = tf.paragraphs[0] if i == 0 else tf.add_paragraph()
        para.alignment = {'l': PP_ALIGN.LEFT, 'c': PP_ALIGN.CENTER, 'r': PP_ALIGN.RIGHT}[align]
        para.line_spacing = lh
        if sp and i: para.space_before = Pt(sp / 2)
        segs = p if isinstance(p, list) else [(p, {})]
        for t, o in segs:
            r = para.add_run(); r.text = t
            f = r.font; f.name = o.get('font', font); f.size = Pt(o.get('size', size) / 2)
            f.bold = o.get('bold', bold); f.color.rgb = rgb(o.get('color', color))
    return tb


def B(t, **o): o.setdefault('bold', True); return (t, o)
def N(t, **o): return (t, o)
def C(t, **o): o.setdefault('font', MONO); o.setdefault('color', GREEN); o.setdefault('bold', True); return (t, o)


def notes(s, t): s.notes_slide.notes_text_frame.text = t


def header(s, num, title, kicker=None):
    bg(s, PAPER)
    box(s, 0, 0, 1920, 14, fill=GREEN, r=0)
    if kicker:
        text(s, 120, 62, 1400, 40, kicker, size=26, color=GREEN, bold=True)
    text(s, 120, 104 if kicker else 80, 1600, 90, title, size=60, bold=True)
    text(s, 1700, 1024, 120, 30, f'05 · {num}', size=22, color=MUTED, align='r')


def prompt(s, x, y, w, h, body, label='에이전트에게', size=28):
    box(s, x, y, w, h, fill=DARK, r=0.05)
    box(s, x, y + 20, 10, h - 40, fill=YEL, r=0)
    text(s, x + 44, y + 26, w - 80, 34, label, size=22, color=YEL, bold=True)
    text(s, x + 44, y + 70, w - 88, h - 90, body.split('\n'), size=size, color='#EAF2EC', lh=1.35)


def cmd(s, x, y, w, body, label='PowerShell', size=28, h=110):
    box(s, x, y, w, h, fill=CODEBG, r=0.08)
    text(s, x + 32, y + 16, w - 60, 28, label, size=20, color='#9FB8A8')
    text(s, x + 32, y + 50, w - 60, h - 56, body, size=size, color='#FFFFFF', font=MONO, bold=True)


def card(s, x, y, w, h, title, body, fill=WHITE, tcolor=INK, bcolor=INK, icon=None, tsize=34, bsize=27, line=LINE):
    box(s, x, y, w, h, fill=fill, line=line if fill == WHITE else None, r=0.07, lw=1.5)
    ty = y + 34
    if icon:
        text(s, x + 36, ty, 70, 60, icon, size=44)
        text(s, x + 112, ty + 6, w - 140, 50, title, size=tsize, bold=True, color=tcolor)
    else:
        text(s, x + 36, ty, w - 72, 50, title, size=tsize, bold=True, color=tcolor)
    text(s, x + 36, ty + 72, w - 72, h - 110, body, size=bsize, color=bcolor, lh=1.35, sp=10)


def tip(s, x, y, w, h, body, fill=SOFTY, size=27):
    box(s, x, y, w, h, fill=fill, r=0.12)
    text(s, x + 32, y, w - 64, h, body, size=size, anchor='m', lh=1.3)


def chip(s, x, y, w, h, t, fill=SOFT, color=INK, size=26, bold=True):
    box(s, x, y, w, h, fill=fill, r=0.5)
    text(s, x, y, w, h, t, size=size, color=color, bold=bold, align='c', anchor='m')


def arrow(s, x, y, w=60, h=44, color=YEL):
    sh = s.shapes.add_shape(MSO_SHAPE.RIGHT_ARROW, px(x), px(y), px(w), px(h))
    sh.fill.solid(); sh.fill.fore_color.rgb = rgb(color); sh.line.fill.background(); sh.shadow.inherit = False


def step_badge(s, x, y, n, d=84):
    box(s, x, y, d, d, fill=YEL, r=1, shape=MSO_SHAPE.OVAL)
    text(s, x, y, d, d, str(n), size=int(d * 0.48), bold=True, align='c', anchor='m', color=INK)


def new(): return prs.slides.add_slide(BLANK)


# 1 표지 ---------------------------------------------------------------
s = new(); bg(s, DARK)
box(s, 0, 0, 1920, 14, fill=YEL, r=0)
chip(s, 120, 150, 470, 64, '수요 AI 에이전트 빌더스 · 05', fill=YEL, size=26)
text(s, 120, 270, 1500, 160, '나만의 웹앱 만들기', size=124, bold=True, color=WHITE)
text(s, 124, 450, 1200, 70, '설계부터 구글 시트 연결까지', size=50, color=YEL, bold=True)
text(s, 124, 560, 1300, 120, ['에이전트와 함께 기획서 → 디자인 시안 순서로 먼저 설계한 뒤,',
                              'Next.js로 만들어 구글 시트에 데이터를 저장합니다.'], size=32, color='#C9D8CE', lh=1.45)
labels = ['📝 기획서', '🎨 디자인 시안', '🧭 레이아웃', '⚙ Next.js', '📊 구글 시트']
for i, t in enumerate(labels):
    chip(s, 120 + i * 340, 790, 290, 76, t, fill='#24402F', color=WHITE, size=28)
    if i < 4: arrow(s, 120 + i * 340 + 300, 806, 30, 44)
text(s, 124, 940, 900, 40, '12.09 · 약 2시간 30분', size=26, color='#8FA89A')
notes(s, '오늘은 웹앱을 바로 만들지 않고, 기획서와 디자인 시안으로 먼저 설계한 다음 Next.js로 만들고 구글 시트를 DB로 연결합니다. 강의자료 05 페이지를 함께 열어 두세요.')

# 2 오늘의 흐름 -----------------------------------------------------------
s = new(); header(s, 2, '오늘의 흐름', '시작하기 전에')
tip(s, 120, 225, 1680, 110, [[N('이제는 "○○ 웹을 만들어줘" 한 마디면 웹이 나옵니다. 오늘 자료는 따라 치는 설명서가 아니라 '), B('길을 잃지 않게 해 주는 지도'), N('입니다.')]], fill=SOFT, size=29)
steps = [('①', '기획서', '/plan으로 의뢰\n→ plan.md', '20분'), ('②', '디자인 시안', '.html로 여러 개\n받아 고르기', '25분'),
         ('③', '레이아웃', '눌러 보며\n버튼 위치 피드백', '15분'), ('④', 'Next.js로 만들기', 'localhost:3000\n에서 확인', '25분'),
         ('⑤', '구글 시트 DB', '저장하면\n시트에 줄이 생김', '30분')]
X0, W, G = 120, 304, 40
for i, (n, t, d, m) in enumerate(steps):
    x = X0 + i * (W + G)
    dark = i >= 3
    box(s, x, 480, W, 380, fill=GREEN if dark else WHITE, line=None if dark else LINE, r=0.08, lw=1.5)
    text(s, x + 30, 506, 200, 70, n, size=54, bold=True, color=YEL if dark else GREEN)
    text(s, x + 30, 590, W - 50, 60, t, size=33, bold=True, color=WHITE if dark else INK)
    text(s, x + 30, 660, W - 50, 120, d.split('\n'), size=27, color='#DCE8E0' if dark else MUTED, lh=1.35)
    text(s, x + 30, 800, W - 50, 40, m, size=24, bold=True, color=YEL if dark else GREEN)
    if i < 4: arrow(s, x + W + 6, 650, 28, 40)
box(s, 120, 400, 3 * W + 2 * G, 8, fill=GREEN, r=0)
text(s, 120, 418, 900, 44, '설계 · 고치는 비용이 가장 싼 때', size=26, bold=True, color=GREEN)
box(s, 120 + 3 * (W + G), 400, 2 * W + G, 8, fill=YEL, r=0)
text(s, 120 + 3 * (W + G), 418, 600, 44, '만들기', size=26, bold=True, color='#9A7A00')
text(s, 120, 905, 1680, 50, '+ 시작 전 준비(Node.js · 작업 폴더) 10분, 마지막 정리 · 06 예고 10분', size=26, color=MUTED)
notes(s, '앞의 세 단계는 설계, 뒤의 두 단계가 만들기입니다. 설계에 시간을 더 쓰는 이유는 뒤에서 설명합니다. 명령은 강의자료 페이지에서 복사하고, 막히면 에이전트에게 묻는 것이 기본입니다.')

# 3 .html vs Next.js ----------------------------------------------------
s = new(); header(s, 3, '간단한 웹은 .html, 복잡한 웹은 Next.js', '0-1')
card(s, 120, 250, 780, 600, '📄 .html 파일 한 장',
     ['소개 페이지, 타이머, 계산기, 혼자 푸는 퀴즈', '파일 하나를 더블클릭하면 열림', '내 브라우저 안에서만 돌아감'], bsize=30)
chip(s, 156, 740, 560, 70, '간단한 웹은 이것으로 충분합니다', fill=SOFT, size=27)
box(s, 960, 250, 840, 600, fill=GREEN, r=0.07)
text(s, 996, 284, 760, 50, '⚙ Next.js 웹앱', size=34, bold=True, color=WHITE)
rows = [('AI 기능', '비밀 키를 숨겨 둘 서버가 필요'), ('데이터베이스(DB)', '여러 사람이 같은 데이터를 저장하고 봄'),
        ('로그인', '사람마다 다른 화면과 권한'), ('여러 라이브러리', '애니메이션, 차트, 지도, QR…')]
for i, (a, b) in enumerate(rows):
    y = 370 + i * 88
    text(s, 996, y, 780, 80, [[B(a, color=YEL), N('  ' + b, color='#E7F0EA')]], size=29)
chip(s, 996, 740, 640, 70, '복잡한 기능이 붙으면 전문 웹 프레임워크로', fill=YEL, size=27)
text(s, 120, 900, 1680, 60, [[N('오늘은 Next.js로 만듭니다. 03에서 쓴 '), B('파이썬'), N('처럼, 이번에는 '), B('자바스크립트'), N(' 세계의 도구입니다.')]], size=28, color=MUTED)
notes(s, '어떤 웹은 .html 한 장으로 충분합니다. 하지만 AI 키를 숨기거나, 여러 사람이 같은 데이터를 쓰거나, 로그인이 필요해지면 서버가 있는 웹앱이 필요합니다. 그때 쓰는 전문 도구가 Next.js입니다.')

# 4 Next.js는 무엇인가 ----------------------------------------------------
s = new(); header(s, 4, 'Next.js는 무엇인가', '0-2')
text(s, 120, 220, 1680, 110, [[N('웹앱에 늘 필요한 뼈대와 도구를 미리 갖춘 '), B('작업 틀(전문 웹 프레임워크)', color=GREEN), N('.  '),
                              N('화면(프론트엔드)과 서버(백엔드)를 '), B('한 프로젝트'), N('에서 함께 만듭니다.')]], size=31, lh=1.4)
items = [('🗂', '화면마다 주소', '폴더를 만들면 /teacher, /result 같은 페이지 주소가 자동으로'),
         ('🔐', '서버에 비밀 숨기기', 'API 키, 시트 주소처럼 남이 보면 안 되는 값을 서버에만'),
         ('🔌', 'DB · AI 연결', '서버 쪽 코드(API 라우트)가 구글 시트나 AI를 대신 불러 줌'),
         ('🧩', '라이브러리', '애니메이션, 차트, 지도 같은 부품을 npm install로'),
         ('🚀', '쉬운 배포', 'Vercel에 명령 한 줄로 올려 인터넷 주소 받기 (06)'),
         ('🤖', '에이전트가 잘 앎', '많이 쓰이는 만큼 AI 에이전트가 가장 잘 다루는 도구 중 하나')]
for i, (ic, t, d) in enumerate(items):
    x = 120 + (i % 3) * 572; y = 370 + (i // 3) * 300
    card(s, x, y, 536, 270, t, d, icon=ic, tsize=32, bsize=27)
notes(s, '프레임워크는 뼈대와 배관이 미리 깔린 상태라고 생각하면 됩니다. 여섯 가지 중 오늘 특히 쓰는 것은 서버에 비밀 숨기기와 DB 연결입니다. 배포는 06에서 합니다.')

# 5 자바스크립트로 -----------------------------------------------------------
s = new(); header(s, 5, '이번에는 자바스크립트로 만듭니다', '0-2')
text(s, 120, 220, 1680, 110, [[N('웹은 여러 언어로 만들 수 있습니다. '), B('파이썬'), N('(Django, FastAPI), 자바, PHP… 이번에는 브라우저가 원래 알아듣는 '),
                              B('자바스크립트', color=GREEN), N('로, 화면과 서버를 한 언어로 만듭니다.')]], size=30, lh=1.4)
rows = [('언어', '파이썬', '자바스크립트 (TypeScript)'), ('실행 엔진', '파이썬 실행 프로그램', 'Node.js'),
        ('라이브러리 설치', 'pip install', 'npm install'), ('웹 프레임워크', 'Django, FastAPI', 'Next.js (React 기반)')]
TX, TW = 120, 1680; cw = [360, 640, 680]
box(s, TX, 370, TW, 84, fill=DARK, r=0.15)
hx = TX
for j, h in enumerate(['', '🐍 03 · 파이썬', '🟨 05 · 자바스크립트']):
    text(s, hx + 36, 370, cw[j] - 40, 84, h, size=30, bold=True, color=YEL if j == 2 else WHITE, anchor='m'); hx += cw[j]
for i, r in enumerate(rows):
    y = 470 + i * 96
    box(s, TX, y, TW, 84, fill=WHITE if i % 2 == 0 else SOFT, r=0.12)
    hx = TX
    for j, v in enumerate(r):
        mono = v.startswith(('pip', 'npm'))
        text(s, hx + 36, y, cw[j] - 40, 84, v, size=30, bold=(j != 1), color=MUTED if j == 0 else (GREEN if j == 2 else INK),
             anchor='m', font=MONO if mono else KR); hx += cw[j]
tip(s, 120, 870, 1680, 110, [[B('TypeScript'), N(' = 자바스크립트 + 값의 종류를 적는 규칙(실수를 미리 잡아 줌).  '), B('React'), N(' = 화면을 부품처럼 조립하는 라이브러리. 코드는 에이전트가 씁니다.')]], size=27)
notes(s, '03에서 파이썬으로 했던 것과 짝을 지어 보면 낯설지 않습니다. pip install이 npm install로 바뀌는 정도입니다. 코드는 에이전트가 쓰니, 우리는 무엇을 만들지 정하고 결과를 확인하면 됩니다.')

# 6 한눈에 보는 웹앱 지도 ---------------------------------------------------------
s = new(); header(s, 6, '한눈에 보는 웹앱 지도', '0-3')
KEYLINE = '#E2B93B'


def mitem(s, x, y, w, h, icon, title, sub, key=False, tsize=29, ssize=22, stack=False):
    sh = box(s, x, y, w, h, fill=SOFTY if key else WHITE, line=KEYLINE if key else LINE, r=0.14, lw=2 if key else 1.5)
    if key:
        from pptx.enum.dml import MSO_LINE_DASH_STYLE
        sh.line.dash_style = MSO_LINE_DASH_STYLE.DASH
    if stack:
        text(s, x + 22, y + 14, w - 40, 50, icon, size=40)
        text(s, x + 22, y + 66, w - 40, 44, title, size=tsize, bold=True)
        text(s, x + 22, y + 108, w - 40, h - 116, sub, size=ssize, color=MUTED, lh=1.25)
    else:
        text(s, x + 22, y, 64, h, icon, size=36, anchor='m')
        text(s, x + 92, y + 12, w - 110, 42, title, size=tsize, bold=True)
        text(s, x + 92, y + 52, w - 110, h - 56, sub, size=ssize, color=MUTED, lh=1.2)


def mtag(s, x, y, n, t, color=GREEN):
    box(s, x, y, 46, 46, fill=DARK, r=1, shape=MSO_SHAPE.OVAL)
    text(s, x, y, 46, 46, n, size=24, bold=True, color=WHITE, align='c', anchor='m', font=MONO)
    text(s, x + 62, y, 1200, 46, t, size=29, bold=True, color=color, anchor='m')


# ③ 바깥 서비스 (위, 공유)
box(s, 120, 205, 1680, 330, fill=SOFT, r=0.06)
mtag(s, 150, 225, '3', '바깥 서비스 · 빌려 쓰는 기능과 데이터')
text(s, 150, 286, 1100, 36, [[N('API · ', color=MUTED), B('API 키'), N('로 부르기', color=MUTED)]], size=24)
apis = [('🤖', 'AI', '글 다듬기, 피드백'), ('🌦', '날씨', '오늘 실외 체육 가능?'),
        ('🏫', '공공 데이터', '급식·학사일정·미세먼지'), ('🗺', '지도·번역 등', '필요한 기능 빌려 쓰기')]
for i, (ic, t, d) in enumerate(apis):
    mitem(s, 150 + i * 290, 330, 272, 185, ic, t, d, stack=True, tsize=28, ssize=21)
text(s, 1340, 286, 460, 36, [[N('DB · ', color=MUTED), B('Apps Script'), N('로 부르기', color=MUTED)]], size=24)
mitem(s, 1340, 330, 430, 185, '📊', '구글 시트', '데이터 저장소. ①과 ②가 같은 시트를 씀', ssize=22)

# 위아래 연결
for x, t, k in [(120, '만드는 중에도 연결', '🔑 .env.local의 키로'), (1060, '배포한 뒤에도 연결', '🔑 환경 변수의 키로')]:
    sh = s.shapes.add_shape(MSO_SHAPE.UP_DOWN_ARROW, px(x + 60), px(545), px(44), px(70))
    sh.fill.solid(); sh.fill.fore_color.rgb = rgb(GREEN); sh.line.fill.background(); sh.shadow.inherit = False
    text(s, x + 124, 552, 620, 56, [[B(t, color=GREEN), N('   ' + k, color=MUTED, size=24)]], size=28, anchor='m')

# ① 내 컴퓨터 · ② 인터넷 (아래)
for x, n, t, items in [
    (120, '1', '내 컴퓨터 · 로컬', [('📁', '내 프로젝트 폴더', '에이전트가 코드 파일을 만드는 곳. 원본은 늘 여기', False),
                                 ('🏠', 'localhost:3000', '만들면서 미리 보기. 나만 보임', False),
                                 ('🔑', '.env.local', '비밀 키·시트 주소. 인터넷에 올리지 않음', True)]),
    (1060, '2', '인터넷 · Vercel', [('🌐', '내앱.vercel.app', '24시간 열린 내 웹 주소', False),
                                  ('📱', '누구나 접속', '학생·동료가 휴대폰으로 들어옴', False),
                                  ('🔑', '환경 변수', '.env.local의 값을 Vercel에 따로 넣음', True)])]:
    box(s, x, 625, 740, 375, fill=SOFT, r=0.06)
    mtag(s, x + 30, 643, n, t)
    for i, (ic, a, b, key) in enumerate(items):
        mitem(s, x + 30, 705 + i * 96, 680, 86, ic, a, b, key=key, tsize=27, ssize=21)
arrow(s, 900, 770, 120, 70)
text(s, 860, 700, 200, 50, '배포', size=32, bold=True, color=GREEN, align='c')
text(s, 860, 850, 200, 70, ['복사본을', '올림'], size=22, color=MUTED, align='c', lh=1.2)
notes(s, '05와 06에서 만들 웹앱의 전체 지도입니다. 아래 왼쪽 ① 내 컴퓨터에서 만들고 localhost로 나만 봅니다. 이때도 AI, 날씨, 구글 시트 같은 위쪽 ③ 바깥 서비스를 진짜로 불러 시험할 수 있고, 키는 .env.local에 둡니다. 다 되면 ② Vercel로 배포해 주소를 받고, 배포한 웹앱도 같은 바깥 서비스를 부르므로 키를 환경 변수에 한 번 더 넣습니다. 노란 점선 열쇠가 핵심입니다. 키는 서버 쪽에만 둡니다. 만들다가 "지금 어디를 하고 있지?" 싶을 때 이 지도로 돌아옵니다.')

# 7 건물 짓기처럼 + 왜 설계부터 ------------------------------------------------
s = new(); header(s, 7, '건물 짓기처럼, 설계부터', '0-4 · 0-5')
rows = [('건축주', '나'), ('건축가', 'AI 에이전트'), ('기획 · 설계', '기획서 (무엇을, 누가, 어떤 기능)'), ('조감도 · 모형', '디자인 시안 (.html)'), ('시공', 'Next.js로 만들기')]
box(s, 120, 240, 860, 80, fill=DARK, r=0.15)
text(s, 156, 240, 330, 80, '🏗 건물 짓기', size=29, bold=True, color=WHITE, anchor='m')
text(s, 470, 240, 490, 80, '💻 웹앱 만들기', size=29, bold=True, color=YEL, anchor='m')
for i, (a, b) in enumerate(rows):
    y = 336 + i * 104
    box(s, 120, y, 860, 92, fill=WHITE if i % 2 == 0 else SOFT, r=0.12)
    text(s, 156, y, 300, 92, a, size=29, bold=True, color=MUTED, anchor='m')
    text(s, 470, y, 490, 92, b, size=28, bold=True, anchor='m')
card(s, 1040, 240, 760, 330, '🧱 벽 허물기', '다 지은 뒤에 설계를 고치면 공사가 커집니다. 나중에 "로그인도 넣자", "저장도 하자"고 하면 이미 지은 곳을 뜯어고쳐야 합니다.', bsize=28)
card(s, 1040, 596, 760, 260, '🎨 취향', '디자인은 말로 설명하기 어렵습니다. 시안을 여러 개 받아 보고 고르는 편이 훨씬 빠릅니다.', bsize=28)
tip(s, 120, 890, 1680, 96, [[B('설계 단계(기획서 · 디자인 시안)'), N('가 고치는 비용이 가장 싼 때입니다. 여기서 충분히 바꿔 보고, 마음이 정해지면 만들기 시작합니다.')]], size=27)
notes(s, '우리는 건축주이고 에이전트는 건축가입니다. 건축가에게 바로 "지어 주세요"라고 하지 않고 설계부터 하듯이, 에이전트에게도 기획서와 시안부터 받습니다.')

# 8 준비 -------------------------------------------------------------------
s = new(); header(s, 8, '준비 · Node.js와 내 프로젝트 폴더', '1 · 10분')
text(s, 120, 220, 1680, 60, 'Next.js는 Node.js 위에서 돌아갑니다. 03의 파이썬처럼, 웹앱을 돌리는 엔진입니다.', size=30, color=MUTED)
cmd(s, 120, 300, 820, 'node -v', label='① PowerShell · 확인 → v20 이상이면 OK')
cmd(s, 980, 300, 820, 'winget install OpenJS.NodeJS.LTS', label='② 없을 때만 설치 → PowerShell 새로 열기', size=27)
box(s, 120, 450, 820, 400, fill=WHITE, line=LINE, r=0.06, lw=1.5)
text(s, 156, 474, 760, 50, '③ 탐색기에서 폴더 직접 만들기', size=31, bold=True, color=GREEN)
text(s, 156, 540, 760, 180, [[B('Win + E'), N(' → '), B(r'C:\projects'), N(' 폴더로')],
                            [N('오른쪽 클릭 → '), B('새로 만들기 → 폴더')],
                            [N('이름 = '), B('내 웹 프로젝트 이름', color=GREEN), N(' (영어 소문자)')]], size=27, lh=1.4, sp=8)
box(s, 156, 750, 748, 70, fill=SOFT, r=0.2)
text(s, 186, 750, 700, 70, '📁 내 PC › 로컬 디스크 (C:) › projects › quiz-board', size=24, bold=True, anchor='m')
cmd(s, 980, 450, 820, r'cd C:\projects\quiz-board', label='④ 그 폴더로 이동 · quiz-board 자리에 내 폴더 이름')
cmd(s, 980, 580, 820, 'claude', label='⑤ 에이전트 켜기 (codex / agy / grok)')
text(s, 980, 715, 820, 140, [[B('🎒 준비물  '), N('내 웹앱 한 문장(설문)')], [N('개인 구글 계정(Gmail) · 학교 계정은 공개 배포가 막힐 수 있음')]], size=25, lh=1.45, sp=6)
tip(s, 120, 880, 1680, 96, [[N('폴더 이름 예: '), C('quiz-board'), N(' · '), C('reading-log'), N(' · '), C('class-vote'), N('  →  한글 · 띄어쓰기 없이, 띄어쓰기 대신 '), C('-')]], size=27)
notes(s, '이번에는 명령어 대신 탐색기에서 각자 웹 프로젝트 이름으로 폴더를 직접 만듭니다. 자료에 나오는 quiz-board는 예시이니 내 폴더 이름으로 바꿔 입력합니다. node -v에서 빨간 오류가 나오면 winget으로 설치하고 PowerShell을 새로 엽니다.')

# 9 ① /plan으로 의뢰하기 ------------------------------------------------------
s = new(); header(s, 9, '① /plan으로 의뢰하기', '2 · 기획서 쓰기 · 20분')
cmd(s, 120, 230, 560, '/plan', label='에이전트 입력창', size=40, h=130)
text(s, 120, 400, 560, 320, [[B('계획 모드', color=GREEN), N('에서는 에이전트가 파일을 건드리지 않고 계획만 세웁니다.')],
                            [N('바로 "만들어줘"가 아니라, '), B('무엇을 만들지 기획서부터'), N(' 함께 씁니다.')]], size=29, lh=1.4, sp=30)
prompt(s, 730, 230, 1070, 570,
       '웹앱을 하나 만들고 싶어.\n\n- 만들고 싶은 것: (설문에 적은 한 문장)\n- 쓰는 사람: (나 혼자 / 우리 반 학생 / 동료 교사)\n- 기술 스택: Next.js, 구글 시트 + Apps Script를\n  DB로 사용 (DB가 필요하면)\n\n궁금한 게 있으면 기획서 쓰기 전에\n나에게 먼저 질문해줘.',
       label='에이전트에게 · 계획 모드에서', size=28)
tip(s, 120, 840, 1680, 120, [[B('기술 스택을 처음부터 알려 주는 것'), N('이 핵심입니다. 에이전트가 질문하면 답해 주세요. 답하면서 내가 원하는 것이 더 또렷해집니다.')]], size=27, fill=SOFT)
notes(s, '괄호 부분만 내 것으로 바꿔서 보냅니다. 에이전트가 되묻는 질문(누가 쓰는지, 무엇을 저장하는지 등)에 답하는 과정이 곧 기획입니다.')

# 10 기획서에서 꼭 고민할 것 ------------------------------------------------------
s = new(); header(s, 10, '기획서에서 꼭 고민할 것', '2-2')
qs = [('📦', 'DB가 필요한가?', '새로고침해도 남아야 하거나, 여러 사람이 같은 데이터를 보면 필요', '오늘 구글 시트로'),
      ('🔐', '로그인이 필요한가?', '대부분은 입장 코드나 교사용 비밀번호로 충분', '오늘은 소개만'),
      ('🤖', 'AI 기능이 붙는가?', '요약, 피드백, 문제 만들기 → 기획서에 "06에서 추가"', '06에서 붙임'),
      ('🧩', '어떤 라이브러리?', '애니메이션, 차트, 지도, QR 코드 같은 부품', '5단계에서 설치')]
for i, (ic, t, d, tag) in enumerate(qs):
    x = 120 + (i % 2) * 860; y = 225 + (i // 2) * 250
    card(s, x, y, 820, 226, t, d, icon=ic, tsize=32, bsize=27)
    chip(s, x + 820 - 270, y + 34, 240, 52, tag, fill=SOFTY, size=22)
prompt(s, 120, 740, 1680, 250, '이 웹앱에 쓰면 좋은 라이브러리가 있으면 추천해줘. 각각 무엇에 쓰는지, 믿을 만한지(다운로드 수, 만든 곳)도 알려주고 plan.md에 적어줘.',
       label='(선택) 에이전트에게 · 라이브러리 물어보기', size=29)
notes(s, '네 가지를 기획서 단계에서 정해 두면 나중에 뜯어고칠 일이 줄어듭니다. 특히 DB와 로그인은 나중에 바꾸기 어렵습니다. 로그인과 전문 DB(Supabase 등)는 강의자료의 더 알아보기에 있습니다.')

# 11 plan.md로 남기기 ----------------------------------------------------------
s = new(); header(s, 11, '기획서를 plan.md로 남기기', '2-3')
tip(s, 120, 225, 1680, 110, [[B('⚠ 계획이 마음에 들어도 바로 승인하지 마세요.'), N('  승인하면 에이전트가 곧장 만들기 시작할 수 있습니다.')]], size=29)
prompt(s, 120, 370, 1000, 200, '좋아. 아직 만들지 말고, 이 내용을 plan.md 파일로만 저장해줘.', size=31)
box(s, 1170, 370, 630, 480, fill=WHITE, line=LINE, r=0.05, lw=1.5)
text(s, 1206, 396, 560, 50, '📄 plan.md', size=32, bold=True, font=MONO, color=GREEN)
text(s, 1206, 462, 570, 380, ['# 목적', '# 쓰는 사람', '# 화면 · 기능', '# 저장할 데이터 → DB: 구글 시트', '# AI 기능 → 06에서 추가', '# 라이브러리', '# 디자인 규칙 · 화면 구성'],
     size=25, color=INK, lh=1.5)
text(s, 120, 610, 1000, 260, [[B('plan.md는 설계도 원본', color=GREEN), N('입니다.')],
                             [N('무엇을 바꾸든 '), B('"plan.md도 고쳐줘"'), N('를 덧붙이세요.')],
                             [N('다음 시간에 새 대화를 열어도 '), B('"plan.md를 읽고 이어서 작업하자"'), N('면 됩니다.')]], size=29, lh=1.45, sp=16)
text(s, 120, 905, 1680, 60, [[N('실수로 승인했다면?  '), B('Esc 두 번'), N(' (또는 /rewind)으로 되돌리고 다시 말하기')]], size=27, color=MUTED)
notes(s, 'plan.md는 나와 에이전트가 함께 보는 설계도입니다. 대화는 사라져도 파일은 남습니다. 이후 단계에서 디자인 규칙, 화면 구성도 이 파일에 계속 쌓습니다.')

# 12 ② 디자인 시안 · 방법 1 ------------------------------------------------------
s = new(); header(s, 12, '② 디자인 시안 받기 · 방법 1 말로', '3 · 25분')
text(s, 120, 220, 1680, 100, [[N('디자인은 '), B('취향의 영역'), N('. 시안은 Next.js가 아니라 가벼운 '), B('.html', font=MONO, color=GREEN), N('로 받습니다(빨리 만들고 쉽게 버리기). '),
                              B('계획 모드는 끄고', color=GREEN), N(' 진행합니다.')]], size=29, lh=1.4)
prompt(s, 120, 345, 1680, 230, 'plan.md를 보고 첫 화면 디자인 시안을 3개 만들어줘. 아직 Next.js 말고 .html 파일 하나씩으로.\n시안 A는 따뜻하고 친근한 느낌, B는 깔끔하고 미니멀한 느낌, C는 대담하고 색이 강한 느낌으로.', size=28)
mocks = [('A · 따뜻하고 친근한', '#FBE7D3', '#E07A3F'), ('B · 깔끔하고 미니멀', '#FFFFFF', '#1A1A1A'), ('C · 대담하고 색이 강한', '#2B1B5A', '#FF4F8B')]
for i, (t, b1, b2) in enumerate(mocks):
    x = 120 + i * 300
    box(s, x, 610, 270, 200, fill=b1, line=LINE, r=0.06, lw=1.5)
    box(s, x + 24, 640, 150, 22, fill=b2, r=0.5); box(s, x + 24, 680, 220, 14, fill=LINE, r=0.5); box(s, x + 24, 706, 180, 14, fill=LINE, r=0.5)
    box(s, x + 24, 750, 110, 36, fill=b2, r=0.5)
    text(s, x, 822, 270, 40, t, size=22, bold=True, align='c', color=MUTED)
text(s, 1060, 610, 740, 40, '말로 하기 어렵다면 이런 낱말을 섞어 보세요', size=26, bold=True, color=GREEN)
words = ['미니멀', '파스텔', '다크 모드', '신문·잡지 같은', '손글씨 느낌', '귀여운', '고급스러운', '레트로', '둥근 모서리', '큰 글씨', '여백 많이', '카드형', '학교 칠판 느낌']
x, y = 1060, 670
for w in words:
    ww = 40 + len(w) * 24
    if x + ww > 1800: x, y = 1060, y + 64
    chip(s, x, y, ww, 50, w, fill=WHITE, size=22, bold=False); x += ww + 12
notes(s, '세 시안이 서로 확실히 다르게 나오도록 느낌을 나눠 주문합니다. 비슷하게 나오면 "A는 다크 모드, B는 신문처럼 글자 중심"처럼 더 구체적으로 다르게 주문합니다.')

# 13 방법 2·3 ---------------------------------------------------------------
s = new(); header(s, 13, '② 디자인 시안 받기 · 방법 2·3 레퍼런스', '3-2 · 3-3')
for i, (t, d, p) in enumerate([
    ('방법 2 · Awwwards', '전 세계에서 디자인이 뛰어난 웹사이트를 모아 상을 주는 곳. 마음에 드는 사이트를 보여 주는 것이 말보다 정확합니다.',
     'awwwards.com에 방문해서 내 웹앱과 어울리는 디자인으로 시안을 만들어줘.'),
    ('방법 3 · getdesign.md', '유명 웹사이트의 디자인(색, 글꼴, 여백, 버튼 모양)을 글로 정리한 DESIGN.md 모음. 에이전트가 그 스타일을 일정하게 따라 만듭니다.',
     'getdesign.md에서 내 웹앱과 어울리는 DESIGN.md를 골라 이 폴더에 받고, 그 스타일로 시안을 만들어줘.')]):
    x = 120 + i * 860
    box(s, x, 225, 820, 600, fill=WHITE, line=LINE, r=0.05, lw=1.5)
    text(s, x + 40, 256, 740, 50, t, size=34, bold=True, color=GREEN)
    text(s, x + 40, 322, 740, 170, d, size=27, lh=1.4)
    prompt(s, x + 30, 520, 760, 280, p, size=28)
text(s, 120, 845, 1680, 40, [[N('마음에 드는 화면을 캡처해서 붙여 넣어도 됩니다: '), B('Alt+V', font=MONO, color=GREEN)]], size=26, color=MUTED)
tip(s, 120, 900, 1680, 90, [[B('⚠ 느낌만 가져오기.'), N(' 남의 사이트를 그대로 복제하거나 로고·사진·그림을 쓰면 저작권 문제. "베끼지 말고 분위기만"을 덧붙이세요.')]], size=27)
notes(s, '방법 1~3은 섞어 써도 됩니다. Awwwards에서 직접 고른 사이트 주소를 주는 것도 좋습니다. getdesign.md로 받은 DESIGN.md는 Next.js로 만들 때도 같은 기준으로 씁니다.')

# 14 고르고 고쳐 말하기 ----------------------------------------------------------
s = new(); header(s, 14, '고르고 고쳐 말하기', '3-4')
text(s, 120, 220, 1680, 60, '시안을 나란히 띄워 보고, 섞거나 고칩니다.', size=30, color=MUTED)
for i, (w, c) in enumerate([('무엇을', '제목 · 색 · 버튼'), ('어디를', '맨 위 · 아래쪽 · 결과 화면'), ('어떻게', '더 크게 · 둥글게 · 따뜻하게')]):
    x = 120 + i * 572
    box(s, x, 300, 536, 170, fill=GREEN, r=0.1)
    text(s, x + 36, 322, 460, 60, w, size=40, bold=True, color=YEL)
    text(s, x + 36, 392, 460, 50, c, size=27, color='#E2ECE5')
prompt(s, 120, 510, 1680, 190, 'B 시안으로 갈게. 색은 A처럼 따뜻하게 바꾸고, 맨 위 제목은 더 크게, 버튼은 둥글고 크게 해줘.', label='고쳐 말하기 예', size=30)
prompt(s, 120, 730, 1680, 190, "정한 디자인의 색, 글꼴, 모서리, 여백을 plan.md에 '디자인 규칙'으로 적어줘.", label='정해지면', size=30)
notes(s, '"별로야"보다 "무엇을, 어디를, 어떻게"로 말하면 한 번에 고쳐집니다. 정한 디자인은 plan.md에 디자인 규칙으로 남겨야 Next.js로 만들 때도 그대로 따라 합니다.')

# 15 ③ 레이아웃 ----------------------------------------------------------------
s = new(); header(s, 15, '③ 레이아웃과 버튼 위치 다듬기', '4 · 15분')
text(s, 120, 220, 1180, 100, [[N('화면 나누기와 이동은 에이전트가 plan.md를 보고 잡아 줍니다. 우리는 '), B('눌러 볼 수 있는 시안'), N('으로 '), B('레이아웃과 버튼 위치', color=GREEN), N('만 피드백합니다.')]], size=28, lh=1.4)
prompt(s, 120, 350, 1180, 250, '정한 디자인으로 모든 화면의 시안을 prototype.html 하나에 만들어줘.\n버튼을 누르면 화면이 넘어가게 해서 실제처럼 눌러 볼 수 있게 하고, 휴대폰 화면에서도 보기 좋게 해줘.', size=27)
text(s, 120, 630, 1180, 44, '눌러 보며 볼 점', size=30, bold=True, color=GREEN)
for i, q in enumerate(['가장 중요한 버튼이 눈에 잘 띄나요?', '휴대폰에서 엄지가 닿는 곳에 있나요? 글씨·버튼이 작지 않나요?', '돌아가기 버튼이 늘 보이나요?']):
    y = 690 + i * 70
    box(s, 120, y + 8, 40, 40, fill=YEL, r=0.25); text(s, 120, y + 8, 40, 40, '✓', size=24, bold=True, align='c', anchor='m')
    text(s, 180, y, 1120, 60, q, size=27, anchor='m')
box(s, 1400, 220, 400, 760, fill=DARK, r=0.12)
box(s, 1424, 270, 352, 660, fill=WHITE, r=0.06)
box(s, 1450, 300, 200, 26, fill=GREEN, r=0.5); box(s, 1450, 350, 300, 120, fill=SOFT, r=0.08); box(s, 1450, 490, 300, 120, fill=SOFT, r=0.08)
box(s, 1450, 840, 300, 66, fill=YEL, r=0.3); text(s, 1450, 840, 300, 66, '제출', size=28, bold=True, align='c', anchor='m')
text(s, 1424, 770, 352, 50, '👍 엄지 닿는 아래쪽에 큰 버튼', size=20, bold=True, align='c', color=GREEN)
tip(s, 120, 920, 1180, 70, [[N('다 정해지면 → '), B('"지금 prototype.html의 화면 구성을 plan.md에 반영해줘."')]], size=25, fill=SOFT)
notes(s, '피드백 예: "결과 화면에 처음으로 돌아가는 버튼이 없어. 그리고 제출 버튼을 화면 아래쪽으로 옮기고 더 크게 해줘." 여기까지가 설계입니다. 폴더에 plan.md, 디자인 시안, prototype.html이 생겼습니다.')

# 16 ④ Next.js로 만들기 ----------------------------------------------------------
s = new(); header(s, 16, '④ Next.js로 만들기', '5 · 25분')
prompt(s, 120, 225, 1000, 480, '이제 plan.md와 prototype.html을 그대로 따라\nNext.js로 웹앱을 만들어줘.\n- 이 폴더 안에 web 폴더를 만들어서,\n  Next.js(App Router) + TypeScript로.\n  설치할 때 묻는 건 기본값으로\n- 디자인은 prototype.html과 똑같이\n- 데이터 저장은 아직 하지 말고, 화면과 이동만 먼저\n다 만들면 내가 직접 실행해 보는 방법을 알려줘.', size=27)
text(s, 120, 725, 1000, 110, [[N('설치할 것이 많아 '), B('자동 모드'), N('(Shift+Tab → auto mode)를 켜 두면 편합니다. 처음 설치는 '), B('수백 MB, 몇 분'), N(' 걸립니다.')]], size=27, color=MUTED, lh=1.4)
for i, (t, body, c) in enumerate([('창 1 · 에이전트', '그대로 두고 계속 대화', GREEN), ('창 2 · 새 PowerShell (quiz-board 자리에 내 폴더)', r'cd C:\projects\quiz-board\web; npm run dev', CODEBG)]):
    y = 225 + i * 170
    box(s, 1170, y, 630, 145, fill=c, r=0.08)
    text(s, 1200, y + 20, 570, 36, t, size=24, color=YEL, bold=True)
    text(s, 1200, y + 62, 580, 70, body, size=22 if i else 27, color=WHITE, font=MONO if i else KR, bold=True)
box(s, 1170, 580, 630, 290, fill=WHITE, line=LINE, r=0.05, lw=1.5)
box(s, 1170, 580, 630, 60, fill=SOFT, r=0.05)
text(s, 1200, 580, 570, 60, '🔒 localhost:3000', size=26, font=MONO, bold=True, color=GREEN, anchor='m')
text(s, 1200, 660, 570, 200, ['내 웹앱이 열림 🎉', '창 2는 끝나지 않는 게 정상', '끌 때는 그 창에서 Ctrl+C'], size=26, lh=1.5)
tip(s, 120, 900, 1680, 90, [[B('localhost'), N(' = 내 PC 안에서만 열리는 주소. 다른 사람도 들어오게 하는 일(배포)은 06에서 합니다.')]], size=27)
notes(s, 'PowerShell 창을 하나 더 열어 개발 서버를 켭니다. 에이전트 창은 그대로 둡니다. 3001 같은 다른 번호가 보이면 그 주소로 엽니다. web 폴더 안에서 실행했는지도 확인하세요.')

# 17 고쳐 말하기와 라이브러리 ------------------------------------------------------
s = new(); header(s, 17, '고쳐 말하기와 라이브러리', '5-3')
text(s, 120, 220, 1680, 100, [[N('화면을 보며 고쳐 말합니다. 03의 '), C('pip install'), N('처럼 웹은 '), C('npm install'), N('로 부품(라이브러리)을 설치합니다. 설치도 에이전트가 합니다.')]], size=29, lh=1.4)
prompt(s, 120, 340, 1680, 180, '카드가 나타날 때 아래에서 부드럽게 올라오는 애니메이션을 넣어줘. Motion 라이브러리를 써줘.', label='예 · 애니메이션', size=30)
libs = [('✨', 'Motion', '부드럽게 나타나고\n움직이는 효과'), ('📊', 'Recharts', '막대 · 선 · 원\n그래프'), ('🔳', 'qrcode', '주소를\nQR 코드로'),
        ('🗺', 'Leaflet', '지도에\n위치 표시'), ('🧪', 'Matter.js', '중력 · 충돌\n물리 실험')]
for i, (ic, n, d) in enumerate(libs):
    x = 120 + i * 344
    box(s, x, 560, 320, 260, fill=WHITE, line=LINE, r=0.07, lw=1.5)
    text(s, x + 30, 584, 80, 60, ic, size=44)
    text(s, x + 30, 654, 270, 50, n, size=32, bold=True, font=MONO, color=GREEN)
    text(s, x + 30, 712, 270, 100, d.split('\n'), size=25, color=MUTED, lh=1.3)
tip(s, 120, 860, 1680, 110, [[B('⚠ 03의 "가짜 라이브러리" 주의는 웹에서도 같습니다.'), N(' 이름이 낯설면 "이 라이브러리 믿을 만해? 다운로드 수와 만든 곳을 확인해줘"라고 물어보세요.')]], size=27)
notes(s, '라이브러리 이름을 외울 필요는 없습니다. 원하는 효과를 말로 설명하고 "어떤 라이브러리가 좋을까?"라고 물어도 됩니다. 저장하면 브라우저가 알아서 새로 고쳐집니다.')

# 18 ⑤ 연결 구조 ---------------------------------------------------------------
s = new(); header(s, 18, '⑤ 구글 시트를 DB로 · 이렇게 연결됩니다', '6 · 30분')
text(s, 120, 220, 1680, 100, [[N('지금은 새로고침하면 입력한 내용이 사라집니다. '), B('데이터베이스(DB)'), N('를 연결해 데이터를 남기고 여러 사람이 같이 씁니다. DB는 익숙한 '), B('구글 시트', color=GREEN), N('로.')]], size=29, lh=1.4)
nodes = [('📱', '브라우저', '입력 · 보기', WHITE, INK), ('⚙', 'Next.js 서버', '🔑 시트 주소는 여기에만\n(.env.local)', GREEN, WHITE),
         ('⚙', 'Apps Script', '시트의 문지기', WHITE, INK), ('📊', '구글 시트', 'DB · 표로 보임', WHITE, INK)]
for i, (ic, t, d, f, c) in enumerate(nodes):
    x = 120 + i * 440
    box(s, x, 360, 370, 300, fill=f, line=None if f != WHITE else LINE, r=0.08, lw=2)
    text(s, x, 384, 370, 70, ic, size=52, align='c')
    text(s, x, 470, 370, 56, t, size=34, bold=True, align='c', color=YEL if f == GREEN else c)
    text(s, x + 20, 540, 330, 110, d.split('\n'), size=25, align='c', color='#E2ECE5' if f == GREEN else MUTED, lh=1.35)
    if i < 3: arrow(s, x + 378, 490, 54, 44)
box(s, 120, 700, 1680, 270, fill=WHITE, line=LINE, r=0.06, lw=1.5)
text(s, 160, 726, 1600, 50, '왜 브라우저가 시트를 직접 부르지 않고 서버를 거칠까?', size=31, bold=True, color=GREEN)
text(s, 160, 790, 1600, 170, [[N('Apps Script 주소를 아는 사람은 '), B('누구나 시트에 쓸 수 있습니다.'), N(' 주소를 서버('), C('.env.local'), N(')에만 두면 브라우저에 보이지 않습니다.')],
                             [B('이것이 .html 한 장으로는 못 하고, 웹앱이라서 되는 일입니다.')]], size=28, lh=1.45, sp=14)
notes(s, '06에서 AI 키를 숨길 때도 똑같은 구조를 씁니다. 비밀은 서버에만 둔다는 원칙을 오늘 시트 주소로 먼저 경험합니다.')

# 19 ⑤ 에이전트 + 내 손 --------------------------------------------------------
s = new(); header(s, 19, '⑤ 구글 시트 연결하기 · 에이전트 + 내 손', '6-2 · 6-3')
prompt(s, 120, 225, 900, 760, "이제 구글 시트를 DB로 연결하자.\n1) 구글 시트에 붙여 넣을 Apps Script 코드를\n   apps-script/Code.gs로 만들어줘. 기획서의\n   '저장할 데이터'에 맞춰 시트 열을 정하고,\n   여러 사람이 동시에 써도 안전하게 해줘.\n2) 웹앱은 브라우저가 아니라 Next.js 서버\n   (API 라우트)에서만 Apps Script를 부르게 하고,\n   주소는 .env.local의 APPS_SCRIPT_URL에서\n   읽게 해줘.\n3) 내가 구글 시트에서 해야 할 일을\n   순서대로 알려줘.", label='에이전트에게 · 코드 받기', size=27)
text(s, 1070, 225, 730, 50, '🖐 내 손으로 (구글 화면)', size=32, bold=True, color=GREEN)
hs = [('개인 Gmail로 구글 시트 새로 만들기', None),
      ('확장 프로그램 → Apps Script', 'Code.gs 통째로 붙여 넣고 저장'),
      ('배포 → 새 배포 → 웹 앱', '실행: 나 · 액세스: 모든 사용자'),
      ('"확인되지 않은 앱" 경고', '고급 → (프로젝트)로 이동 → 허용'),
      ('웹 앱 주소(…/exec)를 에이전트에게', '.env.local에 넣고 개발 서버 다시 켜기')]
for i, (a, b) in enumerate(hs):
    y = 300 + i * 136
    step_badge(s, 1070, y + 6, i + 1, d=64)
    text(s, 1156, y, 650, 50, a, size=28, bold=True)
    if b: text(s, 1156, y + 50, 650, 50, b, size=25, color=MUTED)
notes(s, '코드는 에이전트가 쓰고, 구글 화면에서 누르는 일은 직접 합니다. "확인되지 않은 앱" 경고는 내가 만든 코드라 구글이 검사하지 않았다는 뜻입니다. .env.local을 바꾸면 Ctrl+C 후 npm run dev로 개발 서버를 다시 켜야 새 값을 읽습니다.')

# 20 저장 확인과 막혔을 때 -------------------------------------------------------
s = new(); header(s, 20, '저장 확인과 막혔을 때', '6-4')
box(s, 120, 225, 1680, 150, fill=GREEN, r=0.1)
text(s, 160, 225, 1600, 150, [[B('✅ 성공', color=YEL), N('   웹에서 저장 → 시트에 줄이 생김  ·  시트에서 고침 → 웹 새로고침하면 반영', color=WHITE)]], size=30, anchor='m')
text(s, 120, 410, 900, 50, '안 되면 위에서부터 하나씩', size=31, bold=True, color=GREEN)
chk = [('배포의 액세스 권한이 ', '모든 사용자', '인가?'), ('.env.local을 바꾼 뒤 ', '개발 서버를 껐다 켰나', '?'),
       ('코드를 고쳤다면 ', '배포 관리 → 새 버전', '으로 (새 배포는 주소가 바뀜)'),
       ('방금 배포했다면 ', '1~2분', ' 기다렸다가 다시'), ('학교 계정이라 막혔다면 → ', '개인 Gmail', '로')]
for i, (a, b, c) in enumerate(chk):
    y = 480 + i * 76
    box(s, 120, y + 10, 40, 40, fill=WHITE, line=GREEN, r=0.2, lw=2)
    text(s, 184, y, 1000, 64, [[N(a), B(b, color=GREEN), N(c)]], size=27, anchor='m')
prompt(s, 1220, 410, 580, 420, '웹에서 저장했는데 시트에 안 들어가. 원인을 찾아서 고쳐줘.\n(화면에 나온 오류가 있으면 그대로 붙여 넣기)', label='그래도 안 되면 · 에이전트에게', size=28)
tip(s, 120, 880, 1680, 96, [[N('막히면 "'), B('무엇을 하다가, 무엇이 나왔고, 원래 무엇을 기대했는지'), N('"를 함께 말하면 가장 빨리 풀립니다.')]], size=27, fill=SOFT)
notes(s, 'Apps Script 코드를 고쳤다면 새 배포가 아니라 배포 관리 → 연필 → 버전: 새 버전 → 배포로 올려야 주소가 바뀌지 않습니다.')

# 21 정리 · 06 예고 ---------------------------------------------------------------
s = new(); header(s, 21, '정리 · 06 예고', '7 · 10분')
text(s, 120, 225, 800, 50, '✔ 오늘 만든 것', size=32, bold=True, color=GREEN)
made = [('plan.md', '무엇을 · 누가 · 기능 · 디자인 규칙 · 화면 구성'), ('디자인 시안 · prototype.html', '버리지 말고 두기'),
        ('Next.js 웹앱 (web 폴더)', 'localhost:3000에서 열림'), ('구글 시트 DB', '저장하면 시트에 줄이 생김')]
for i, (a, b) in enumerate(made):
    y = 295 + i * 110
    box(s, 120, y, 800, 96, fill=WHITE, line=LINE, r=0.12, lw=1.5)
    text(s, 150, y + 10, 740, 40, a, size=27, bold=True); text(s, 150, y + 52, 740, 36, b, size=23, color=MUTED)
text(s, 120, 760, 820, 220, [[B('이어 하기  '), C(r'cd C:\projects\quiz-board', size=23), N('  →  '), C('claude -c', size=23)],
                            [B('새 대화라면  '), N('"plan.md를 읽고 이어서 작업하자"')],
                            [B('백업  '), N('내 프로젝트 폴더를 USB · 클라우드에 복사')]], size=26, lh=1.4, sp=14)
box(s, 980, 225, 820, 760, fill=DARK, r=0.06)
text(s, 1020, 255, 760, 50, '06 · AI 기능 · 배포 · 쇼케이스 (12.16)', size=30, bold=True, color=YEL)
plan6 = [('30분', 'AI 기능 붙이기', 'Gemini API 키는 .env.local에 숨기기'), ('30분', '웹 배포', 'Vercel → ○○.vercel.app 주소, 휴대폰으로'),
         ('60분', '각자 마무리', '점검하고 다시 배포'), ('30분', '쇼케이스', '서로의 웹앱 써 보고 피드백')]
for i, (t, a, b) in enumerate(plan6):
    y = 345 + i * 150
    chip(s, 1020, y + 8, 130, 52, t, fill=YEL, size=24)
    text(s, 1180, y, 590, 50, a, size=30, bold=True, color=WHITE)
    text(s, 1180, y + 52, 590, 70, b, size=24, color='#BFD2C6')
notes(s, '기획서에 "06에서 추가"라고 적어 둔 AI 기능을 다음 시간에 붙입니다. 오른쪽 아래 채팅에 오늘 만든 웹앱을 한 줄로 남겨 달라고 안내합니다.')

out = sys.argv[1] if len(sys.argv) > 1 else '05-slides.pptx'
prs.save(out); print('saved', out, len(prs.slides))
