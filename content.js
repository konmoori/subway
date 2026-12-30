// 공개가 승인된 자료만 추가. 링크는 [표시명, https 주소], 이미지는 [경로, 대체 텍스트].
export const profile={email:'',phone:'',resume:'',education:'국제컴퓨터아트학원 · 그래픽 및 편집 디자인',certificates:''}
export const projects=[
 {name:'주합',type:'기획 · 디자인'},
 {name:'MMCA',type:'웹 리뉴얼'},
 {name:'뚜벅',type:'서비스 디자인'}
]
export const archive=[
 {name:'실무 디자인',type:'제이에이치컴퍼니',text:'SNS 광고와 해외 환자 대상 홍보물부터 웹 배너, 상세페이지, 스마트스토어 콘텐츠까지 제작했습니다. 인쇄물로는 전단지, 현수막, POP를 작업했습니다.',images:[]},
 {name:'개인 디자인',type:'국제컴퓨터아트학원',text:'그래픽 디자인 · 편집 디자인',images:[]},
 {name:'영상 콘텐츠',type:'메인 비주얼',text:'광장시장 웹사이트 리뉴얼의 첫 화면에 쓰인 메인 비주얼 영상을 제작했습니다.',videos:[]}
]
export const cabinItems=[
 {
   name: '자기소개',
   text: '사람들이 무엇을 먼저 보고, 어떤 순서로 읽는지 고민합니다.\n종이에서 화면까지, 매체에 어울리는 디자인을 만듭니다.'
 },
 {name:'자격증 및 면허'},
 {name:'도구와 AI',type:'Suno · Google Vids',text:'수박수영장 놀이프로그램을 위한 영상을 만들 때 Suno와 Google Vids를 활용했습니다.'},
 {name:'경력과 교육',type:'제이에이치컴퍼니',text:'SNS 광고 · 해외 환자 대상 홍보 · 온라인 쇼핑몰 디자인 · 인쇄물',education:profile.education,certificates:profile.certificates},
 {name:'성장 이야기',type:'스케치북',text:'국제컴퓨터아트학원에서 그래픽과 편집 디자인을 공부했습니다. 제이에이치컴퍼니에서는 웹과 인쇄물을 오가며 실무 경험을 쌓았습니다.'}
]
export const contact=[
 {name:'연락처',type:'다음 여정',text:profile.email||profile.phone?'함께 만들고 싶은 이야기를 들려주세요.':'아직 공개된 연락처가 없습니다.'},
 {name:'이력서',type:'지효경',text:profile.resume?'':'공개용 이력서가 아직 등록되지 않았습니다.'}
]
