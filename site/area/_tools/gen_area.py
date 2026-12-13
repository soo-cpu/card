# 지역 안내 페이지 생성기 (2026-12-13 v0). 실행: python3 site/area/_tools/gen_area.py .
# 내용은 홈페이지·블로그에 이미 공개된 사실만 씁니다. 새 사례가 생기면 AREAS 의 cases / posts 에 한 줄 추가.
import sys, os, json, html
ROOT = sys.argv[1]
BASE = "https://soo-cpu.github.io/card"   # 도메인 연결 뒤 이 주소만 바꾸고 다시 실행
EST = BASE + "/estimate/?src=area-"
VER = "지역 페이지 2026-12-13 v0"
BRAND = "아르띠꼬스튜디오(주식회사 홈퍼니싱)"
CSS = open(os.path.join(ROOT, "site/apt/_tools/apt.css"), encoding="utf-8").read() + """
.qa{border-bottom:1px solid var(--line)}.qa:first-of-type{border-top:1px solid var(--line)}
.qa summary{cursor:pointer;padding:16px 2px;font-weight:400}.qa p{margin:0 0 18px;font-weight:300;line-height:1.9;color:var(--sub)}
.body p{margin:0 0 16px;font-weight:300;line-height:1.9}.body p:last-child{margin:0}
"""
def e(s): return html.escape(s, quote=True)
ICON_TEL = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/></svg>'
ICON_KAKAO = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M12 4C7 4 3 7.1 3 11c0 2.5 1.7 4.7 4.2 6L6.5 20l3.6-2.3c.6.1 1.2.1 1.9.1 5 0 9-3.1 9-7s-4-6.8-9-6.8z"/></svg>'

C_LOTTE = ("../../apt/guri-lottecastle-signature/", "구리역 롯데캐슬 시그니처", "아파트 · 37평 · 구리시")
C_GALMAE = ("../../apt/guri-galmae-office/", "구리 갈매 상업 사무실", "상업 공간 · 구리시 갈매동")
C_GUUI = ("../../apt/guui-hyundai-2/", "구의현대 2단지", "아파트 · 32평 · 서울 광진구")
C_GODEOK = ("../../apt/godeok-baejae-hyundai/", "고덕 배재현대", "아파트 · 36평 주방 · 서울 강동구")
P_COST = ("https://blog.naver.com/artico_studio/224510869076", "구리 33평 리모델링 비용 (인창동 사례)")
P_PICK = ("https://blog.naver.com/artico_studio/224479325738", "업체 고를 때 꼭 봐야 할 4가지")
P_HOMETOWN = ("https://blog.naver.com/artico_studio/224433082927", "구리 인창 현대홈타운 33평 리모델링")
P_WONIL = ("https://blog.naver.com/artico_studio/224432992626", "구리 아름마을 원일아파트 32평")
P_YEOJU = ("https://blog.naver.com/artico_studio/224424732051", "여주 경기생활 도자미술관 리모델링")

Q_PICK = ("인테리어 업체는 어떻게 고르면 좋을까요?", "먼저 실내건축공사업 면허가 있는지 키스콘(kiscon.net)에서 확인하세요. 1,500만 원이 넘는 실내 공사는 면허 업체만 할 수 있습니다. 그다음 같은 지역 시공 사례, 공정별로 적힌 견적서, 공정별로 나눠 내는 대금 조건, 완공 뒤 A/S 기간을 비교해 보시면 됩니다.")
Q_COST = ("아파트 올수리 비용은 얼마쯤 드나요?", "평형, 공정, 자재 등급에 따라 차이가 큽니다. 1분 간편 견적에서 평형과 공정을 고르면 예상 범위를 바로 보실 수 있고, 정확한 금액은 실측 뒤 공정별 견적서로 안내해 드립니다.")
Q_TERM = ("30평대 아파트 올수리는 기간이 얼마나 걸리나요?", "공사 범위에 따라 다르지만 보통 4~6주 안팎입니다. 착공 전에 공정표를 드리고, 일정이 바뀌면 그날 알려 드립니다.")
Q_PAY = ("공사비는 어떻게 나눠 내나요?", "공사비는 단계마다 나눠 내시고, 결제 전에 그 단계 공사 사진을 먼저 보여 드립니다. 잔금은 완공 뒤 함께 점검한 다음 받습니다.")
Q_HANSSEM = ("한샘 주방·욕실·수납도 같이 할 수 있나요?", "네. 구리 인창동 한샘 리하우스 매장에서 주방, 욕실, 붙박이장 실물을 보고 상담하실 수 있고, 전체 인테리어와 함께 한 번에 시공합니다.")

AREAS = [
 dict(code="guri", name="구리 인테리어", label="Guri", badge="구리에 본사·매장이 있는 업체",
  title=f"구리 인테리어 · 아파트 리모델링 | {BRAND}",
  desc="구리 인창동에 본사와 한샘 리하우스 매장을 둔 실내건축공사업 면허 법인. 구리역 롯데캐슬 시그니처, 인창동·갈매동 시공 사례와 비용·기간·결제 방식 안내. 동구릉역 2번 출구 앞, 상담 1566-5904.",
  lead="아르띠꼬스튜디오는 구리 인창동에 본사와 매장을 두고 2014년부터 구리에서 일해 온 인테리어 업체입니다. 가까운 곳에 있어 실측과 현장 확인, 완공 뒤 A/S까지 빠르게 움직입니다.",
  facts=[("본사·매장","경기도 구리시 동구릉로129번길 2-1, 1층 (8호선 동구릉역 2번 출구 앞, 매장 앞 주차)"),("면허","실내건축공사업 등록 법인 (주식회사 홈퍼니싱)"),("하는 공사","아파트 올수리·부분 공사(주방·욕실·수납), 상가·사무실, 관공서·학교"),("구리 시공 사례","구리역 롯데캐슬 시그니처 37평, 인창 현대홈타운 33평, 아름마을 원일아파트 32평, 갈매 상업 사무실, 구리중학교 보건실")],
  body=["구리는 1990년대에 지은 아파트와 최근 입주한 새 아파트가 함께 있는 도시입니다. 오래된 단지는 배관·전기·창호 상태를 먼저 확인한 뒤 생활 동선을 새로 짜는 전체 리모델링이 많고, 새 아파트는 철거보다 마감을 바꾸고 수납과 조명을 더하는 공사가 중심이 됩니다.",
        "같은 단지를 해 본 업체는 평면과 배관 위치, 관리사무소 공사 규정을 알고 시작합니다. 아래 시공 사례에서 우리 단지나 비슷한 평형이 있는지 먼저 확인해 보세요.",
        "매장에서는 한샘 주방·욕실·붙박이장 실물을 보면서 상담하실 수 있고, 계약 전에 3D 설계로 완성 모습을 미리 보여 드립니다."],
  work=["아파트 전체 리모델링(올수리)","주방·욕실·수납 부분 공사","새 아파트 입주 전 마감·조명·수납 공사","상가·사무실 인테리어","학교·관공서 환경개선 공사","3D 설계와 공정별 견적서"],
  cases=[C_LOTTE, C_GALMAE], posts=[P_COST, P_HOMETOWN, P_WONIL, P_PICK],
  faq=[Q_PICK, Q_COST, Q_TERM, Q_PAY, Q_HANSSEM,
       ("매장은 어디에 있나요?", "8호선 동구릉역 2번 출구 바로 앞(구리역에서도 가깝습니다)이며 매장 앞에 주차할 수 있습니다. 방문 전에 1566-5904로 시간을 잡아 주시면 담당 실장이 기다리고 있겠습니다.")],
  kw=["구리 인테리어","구리 아파트 리모델링","구리 인창동 인테리어","구리 올수리","구리 인테리어 업체","구리 한샘 리하우스","구리 갈매 인테리어","구리 주방 리모델링"]),
 dict(code="namyangju", name="남양주 인테리어 (다산·별내)", label="Namyangju", badge="다산역에서 한 정거장",
  title=f"남양주 인테리어 · 다산·별내 아파트 리모델링 | {BRAND}",
  desc="남양주 다산·별내·진접·호평·평내·도농 아파트 인테리어. 8호선 다산역에서 한 정거장(동구릉역 2번 출구 앞) 구리 매장에서 상담. 실내건축공사업 면허 법인, 공정별 단계 결제, 완공 뒤 2년 무상 A/S. 1566-5904.",
  lead="아르띠꼬스튜디오는 남양주 다산·별내·진접·호평·평내·도농 지역을 시공합니다. 매장은 8호선 동구릉역 2번 출구 앞으로, 다산역에서 한 정거장, 별내역에서 두 정거장입니다.",
  facts=[("시공 지역","남양주시 다산·별내·진접·호평·평내·도농"),("가까운 매장","구리시 동구릉로129번길 2-1, 1층 (8호선 동구릉역 2번 출구 앞, 매장 앞 주차)"),("면허","실내건축공사업 등록 법인 (주식회사 홈퍼니싱)"),("하는 공사","아파트 올수리·부분 공사(주방·욕실·수납), 새 아파트 입주 전 공사, 상가·사무실")],
  body=["다산과 별내는 입주한 지 오래되지 않은 아파트가 많아, 전체를 뜯어내기보다 마감을 바꾸고 수납·조명·중문을 더하는 공사가 잘 맞습니다. 진접·호평·평내·도농처럼 입주한 지 오래된 단지는 주방·욕실 교체나 전체 리모델링이 중심입니다.",
        "새 아파트 공사는 구리역 롯데캐슬 시그니처 37평 사례를, 오래된 아파트 전체 리모델링은 구의현대 2단지 32평 사례를 참고해 보세요. 남양주 현장 사례는 준비되는 대로 이 페이지에 올리겠습니다.",
        "실측과 상담은 남양주 현장으로 찾아가고, 자재와 한샘 주방·욕실 실물은 구리 매장에서 보실 수 있습니다."],
  work=["아파트 전체 리모델링(올수리)","새 아파트 입주 전 마감·조명·수납·중문 공사","주방·욕실 교체","붙박이장·수납 제작","상가·사무실 인테리어","3D 설계와 공정별 견적서"],
  cases=[C_LOTTE, C_GUUI, C_GODEOK], posts=[P_PICK, P_COST],
  faq=[("남양주 어느 지역까지 시공하나요?", "남양주시 다산·별내·진접·호평·평내·도농 지역을 시공합니다. 그 밖의 지역은 1566-5904로 문의해 주세요."),
       ("남양주에서 매장까지 어떻게 가나요?", "매장은 8호선 동구릉역 2번 출구 바로 앞입니다. 다산역에서 한 정거장, 별내역에서 두 정거장이고, 차로 오시면 매장 앞에 주차할 수 있습니다."),
       Q_PICK, Q_COST, Q_TERM, Q_PAY],
  kw=["남양주 인테리어","다산 인테리어","별내 인테리어","다산신도시 인테리어","남양주 아파트 리모델링","진접 인테리어","호평 인테리어","도농 인테리어"]),
 dict(code="public", name="관공서·학교 인테리어", label="Public · School", badge="관공서·학교 50곳 이상 시공",
  title="관공서·학교 인테리어 · 환경개선 공사 | 주식회사 홈퍼니싱 (아르띠꼬스튜디오)",
  desc="주식회사 홈퍼니싱은 실내건축공사업 등록 법인으로 2020년부터 관공서·학교 프로젝트 50곳 이상을 시공했습니다. 서울삼육고등학교 청운2관 리모델링, 구리중학교 보건실 환경개선. 지명원 내려받기, 문의 1566-5904.",
  lead="주식회사 홈퍼니싱은 실내건축공사업 등록 법인입니다. 2020년부터 학교 교실·보건실 환경개선, 관공서 사무 공간 리모델링 등 공공 공간 50곳 이상을 맡아 왔습니다. 계약·세금계산서·실적 증명은 법인명 주식회사 홈퍼니싱으로 진행합니다.",
  facts=[("법인명","주식회사 홈퍼니싱 (인테리어 브랜드 아르띠꼬스튜디오)"),("면허","실내건축공사업 등록"),("실적","관공서·학교 프로젝트 50곳 이상 (2020~2025)"),("주요 공사","서울삼육고등학교 청운2관 리모델링(2025), 구리중학교 보건실 환경개선(2025)"),("연락처","대표번호 1566-5904 · 전화 031-513-9560 · 팩스 031-513-9561"),("주소","경기도 구리시 동구릉로129번길 2-1, 1층")],
  body=["학교와 관공서 공사는 정해진 기간 안에, 쓰는 사람이 있는 건물에서 진행하는 경우가 많습니다. 그래서 착공 전에 공정표를 먼저 드리고, 일정이 바뀌면 그날 알려 드리는 것을 원칙으로 합니다.",
        "디자인과 설계, 시공을 한 회사가 맡기 때문에 담당자께서 여러 업체와 따로 연락하실 필요가 없습니다. 회사 소개와 실적은 지명원(PDF)에서 자세히 보실 수 있습니다."],
  work=["학교 교실 환경개선","보건실 환경개선","학교 건물 리모델링","관공서 사무 공간 리모델링","전시·문화 공간 리모델링","설계·3D 제안서 작성"],
  cases=[], posts=[P_YEOJU],
  faq=[("관공서·학교 공사도 하나요?", "네. 2020년부터 학교 교실·보건실 환경개선, 관공서 사무 공간 리모델링 등 50곳 이상을 시공했습니다. 서울삼육고등학교 청운2관 리모델링, 구리중학교 보건실 환경개선 등이 있습니다."),
       ("실내건축공사업 면허가 있나요?", "네. 주식회사 홈퍼니싱은 실내건축공사업 등록 업체입니다. 키스콘(kiscon.net)에서 업체 이름으로 확인하실 수 있습니다."),
       ("회사 소개 자료를 받을 수 있나요?", "홈페이지에서 지명원(PDF)을 바로 내려받으실 수 있습니다. 그 밖의 서류는 1566-5904 또는 전화 031-513-9560으로 요청해 주세요."),
       ("아르띠꼬스튜디오와 주식회사 홈퍼니싱은 같은 회사인가요?", "네. 아르띠꼬스튜디오는 주식회사 홈퍼니싱의 인테리어 브랜드입니다. 관공서·학교 계약과 서류는 법인명 주식회사 홈퍼니싱으로 진행합니다.")],
  kw=["학교 인테리어 업체","학교 환경개선 공사","관공서 인테리어","보건실 환경개선","교실 리모델링 업체","구리 실내건축공사업","학교 리모델링","공공기관 인테리어"]),
]

def chl(items): return "".join(f'<li><a href="{h}"{" target=_blank rel=noopener" if h.startswith("http") else ""}><b>{e(b)}</b><span>{e(s)}</span><i aria-hidden="true">→</i></a></li>' for h,b,s in items)

def page(a):
    url = f"{BASE}/site/area/{a['code']}/"; est = EST + a["code"]; pub = a["code"] == "public"
    ld = [{"@context":"https://schema.org","@type":"BreadcrumbList","itemListElement":[
            {"@type":"ListItem","position":1,"name":"홈","item":BASE+"/site/"},
            {"@type":"ListItem","position":2,"name":a["name"],"item":url}]},
          {"@context":"https://schema.org","@type":"FAQPage","mainEntity":[{"@type":"Question","name":q,"acceptedAnswer":{"@type":"Answer","text":t}} for q,t in a["faq"]]}]
    facts = "".join(f"<div><dt>{e(k)}</dt><dd>{e(v)}</dd></div>" for k,v in a["facts"])
    body = "".join(f"<p>{e(p)}</p>" for p in a["body"])
    work = "".join(f"<li>{e(w)}</li>" for w in a["work"])
    faq = "".join(f'<details class="qa"><summary>{e(q)}</summary><p>{e(t)}</p></details>' for q,t in a["faq"])
    links = [(h,b,s) for h,b,s in a["cases"]] + [(h,t,"블로그") for h,t in a["posts"]]
    links.append(("../../#profile","회사 지명원","PDF 내려받기") if pub else ("../../works/","시공 사례 전체","사진으로 보기"))
    others = [(f"../{o['code']}/", o["name"], "지역 안내" if o["code"]!="public" else "주식회사 홈퍼니싱") for o in AREAS if o is not a] + [("../../","홈페이지 첫 화면","회사 소개·오시는 길")]
    btn1 = (f'<a class="btn est" href="../../#profile">지명원 내려받기</a>' if pub else f'<a class="btn est" href="{est}">1분 간편 견적 받기</a>')
    bar1 = (f'<a class="est" href="../../#profile">지명원 내려받기</a>' if pub else f'<a class="est" href="{est}">1분 간편 견적</a>')
    return f'''<!doctype html>
<!-- {VER} · 만드는 곳: site/area/_tools/gen_area.py (직접 고치지 말고 생성기를 고친 뒤 다시 실행) -->
<html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>{e(a["title"])}</title>
<meta name="description" content="{e(a["desc"])}">
<link rel="canonical" href="{url}">
<meta name="theme-color" content="#f5f0e8">
<link rel="icon" type="image/png" sizes="32x32" href="../../images/favicon-32.png">
<link rel="apple-touch-icon" href="../../images/apple-touch-icon.png">
<meta property="og:site_name" content="{BRAND}"><meta property="og:title" content="{e(a["title"])}"><meta property="og:description" content="{e(a["desc"])}"><meta property="og:type" content="website"><meta property="og:url" content="{url}"><meta property="og:image" content="{BASE}/site/images/og.jpg">
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Noto+Serif+KR:wght@200;300&family=Cormorant+Garamond:wght@400;500&display=swap">
<style>{CSS}</style>
<meta name="keywords" content="{e(", ".join(a["kw"]))}">
''' + "".join(f'<script type="application/ld+json">{json.dumps(x, ensure_ascii=False)}</script>\n' for x in ld) + f'''</head><body>

<header class="top">
  <a class="logo" href="../../">ARTICO STUDIO</a>
  <a class="back" href="../../">← 홈페이지</a>
</header>

<main>
<div class="in head">
  <nav class="crumb" aria-label="현재 위치"><a href="../../">홈</a> › {e(a["name"])}</nav>
  <span class="badge"><i aria-hidden="true">✓</i>{e(a["badge"])}</span>
  <h1>{e(a["name"])}</h1>
  <p class="meta">{"주식회사 홈퍼니싱 · 실내건축공사업 등록 법인" if pub else BRAND + " · 실내건축공사업 면허 법인"}</p>
  <p class="lead">{e(a["lead"])}</p>
  <div class="cta-row">
    {btn1}
    <a class="btn" href="tel:15665904">{ICON_TEL}1566-5904</a>
  </div>
</div>

<section class="in about" aria-labelledby="h-about">
  <div class="lbl">{a["label"]}</div>
  <h2 id="h-about">{"회사와 실적" if pub else "한눈에 보기"}</h2>
  <dl class="facts">{facts}</dl>
  <div class="plan body">{body}</div>
</section>

<section class="alt" aria-labelledby="h-work"><div class="in">
  <div class="lbl">Our Work</div>
  <h2 id="h-work">{"맡는 공사" if pub else "이 지역에서 하는 공사"}</h2>
  <ul class="work">{work}</ul>
</div></section>

<nav class="in others" aria-labelledby="h-case">
  <div class="lbl">Cases</div>
  <h2 id="h-case">{"실적과 자료" if pub else "시공 사례와 읽을거리"}</h2>
  <ul class="chl">{chl(links)}</ul>
</nav>

<section class="alt" aria-labelledby="h-faq"><div class="in">
  <div class="lbl">FAQ</div>
  <h2 id="h-faq">자주 묻는 질문</h2>
  {faq}
</div></section>

<section class="cta" aria-labelledby="h-cta"><div class="in">
  <h2 id="h-cta">{"공사 문의는 전화로 주세요" if pub else "예상 비용부터 확인해 보세요"}</h2>
  <p class="lead">{"대표번호 1566-5904 · 전화 031-513-9560 · 팩스 031-513-9561. 현장 확인 뒤 설계안과 견적서를 드립니다." if pub else "1분 간편 견적에서 평형과 공정을 고르면 예상 범위가 바로 나옵니다. 정확한 금액은 실측 뒤 공정별 견적서로 안내해 드립니다."}</p>
  <div class="cta-row">
    {btn1}
    <a class="btn" href="tel:15665904">{ICON_TEL}전화 상담</a>
    <a class="btn" href="http://pf.kakao.com/_QmxieX/chat" target="_blank" rel="noopener">{ICON_KAKAO}카카오톡 상담</a>
  </div>
  {"" if pub else '<p class="note">견적은 상담 내용 기준의 예상 금액이며, 실측 후 자재와 설계가 확정되면 달라질 수 있습니다.</p>'}
</div></section>

<nav class="in others" aria-label="다른 안내">
  <div class="lbl">More</div>
  <ul class="chl">{chl(others)}</ul>
</nav>
</main>

<footer><div class="in">
  <a class="logo" href="../../">ARTICO STUDIO</a>
  <div class="biz"><div><b>아르띠꼬스튜디오</b>(주식회사 홈퍼니싱)<br>경기도 구리시 동구릉로129번길 2-1, 1층<br><span class="nw">대표번호 <a href="tel:15665904">1566-5904</a></span></div></div>
  <div>© 2026 Home Furnishing · Artico Studio</div>
</div></footer>
<div class="bar">
  {bar1}
  <a class="call" href="tel:15665904">{ICON_TEL}전화 상담</a>
  <a href="http://pf.kakao.com/_QmxieX/chat" target="_blank" rel="noopener">{ICON_KAKAO}카카오톡 상담</a>
</div>
</body></html>
'''

for a in AREAS:
    d = os.path.join(ROOT, "site/area", a["code"]); os.makedirs(d, exist_ok=True)
    open(os.path.join(d, "index.html"), "w", encoding="utf-8").write(page(a))
print("ok", len(AREAS))
