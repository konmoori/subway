# Portfolio Line
Node에서 `node serve.cjs` 실행 후 http://127.0.0.1:4187/ 접속. 모듈을 사용하므로 HTML 파일을 직접 더블클릭하지 않는다. 실행에 npm 설치나 외부 API가 필요 없다.

## 구성
- index.html, css/ (reset.css → main_style.css → media.css → interaction.css → media-detail.css 순서 유지) — 무대와 반응형 화면
- js/motion.js — 노선 이동과 탑승, js/scenes.js — 사물 좌표와 전환, js/viewer.js — 상세 대화상자
- content.js — 공개 데이터. 고정 안내 문구는 index.html에서 관리한다.
- img — 압축 이미지. private — 로컬 생성 원본. tests/output — 로컬 검증 화면
- docs/design.md — 장면과 에셋. docs/release.md — 권리와 검증 기록

## 자료 교체
content.js의 projects 각 객체에 text, role, contribution, tools 문자열을 추가한다. images는 [상대 경로, 설명] 쌍의 배열로 첫 장이 대표 이미지다. links는 [버튼 이름, HTTPS 주소] 배열로 배포, 기획서, Figma 및 뚜벅 프로토타입을 연결한다. archive의 images와 videos([제목, 상대 경로] 배열)는 배열 순서대로 표시한다. 공개 이미지 WebP 및 영상 MP4, 이력서 PDF는 media에 승인 후 추가하고 media/파일명 경로를 쓴다. 로컬 서버는 영문 소문자·숫자·밑줄·하이픈 경로를 지원한다. profile에 공개용 email, phone, resume 경로와 certificates를 입력한다. 영상과 PDF는 기본 Git 제외 대상이다. 승인 후 배포본에 포함되었는지 개별 확인한다.

## 배포 전
GitHub Pages에서 Deploy from a branch를 선택하고 main 브랜치의 /(root)를 사용한다. 별도 빌드나 사용자 정의 워크플로는 필요 없다. index.html을 루트에 두고 저장소 하위 주소에서도 동작하도록 상대 경로를 유지한다. 개발 자료는 _config.yml에서 제외한다. 공개 전 Git 추적 목록을 확인하고 private, 원본, 비밀, 테스트 결과를 커밋하지 않는다. 커밋과 푸시는 사용자가 직접 진행한다.

## 검증
서버 구동 중 Edge 환경에서 `npm ci --ignore-scripts` 후 `node tests/check.cjs`, `node tests/media.cjs`. tests/compress.cjs는 로컬 private PNG를 다시 WebP로 인코딩할 때만 실행한다.
