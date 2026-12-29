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
 {name:'자기소개',type:'디자이너 지효경',text:'어릴 때 엄마 몰래 혼자 지하철을 타고 낯선 동네를 탐험하곤 했어요. 이 여정에서 열차는 저를, 역은 제가 디자인을 배우고 일하며 쌓은 경험을 뜻합니다.'},
 {name:'디자인 역량',type:'그래픽 · 콘텐츠 · 웹',text:'손에 들고 읽는 전단지부터 휴대폰에서 빠르게 지나가는 SNS 광고, 상품 정보를 찬찬히 살펴보는 상세페이지까지 다양한 매체를 다룹니다.'},
 {name:'도구와 AI',type:'Suno · Google Vids',text:'수박수영장 놀이프로그램을 위한 영상을 만들 때 Suno와 Google Vids를 활용했습니다.'},
 {name:'경력과 교육',type:'제이에이치컴퍼니',text:'SNS 광고 · 해외 환자 대상 홍보 · 온라인 쇼핑몰 디자인 · 인쇄물',education:profile.education,certificates:profile.certificates},
 {name:'성장 이야기',type:'스케치북',text:'국제컴퓨터아트학원에서 그래픽과 편집 디자인을 공부했습니다. 제이에이치컴퍼니에서는 웹과 인쇄물을 오가며 실무 경험을 쌓았습니다.'}
]
export const contact=[
 {name:'연락처',type:'다음 여정',text:profile.email||profile.phone?'함께 만들고 싶은 이야기를 들려주세요.':'아직 공개된 연락처가 없습니다.'},
 {name:'이력서',type:'지효경',text:profile.resume?'':'공개용 이력서가 아직 등록되지 않았습니다.'}
]
