# Portfolio Line
Node에서 `node serve.cjs` 실행 후 http://127.0.0.1:4187/ 접속. 모듈을 사용하므로 HTML 파일을 직접 더블클릭하지 않는다. 실행에 npm 설치나 외부 API가 필요 없다.

## 구성
- site/index.html, site/css/ (reset.css → main_style.css → media.css → interaction.css → media-detail.css 순서 유지) — 무대와 반응형 화면
- site/js/motion.js — 노선 이동과 탑승, site/js/scenes.js — 사물 좌표와 전환, site/js/viewer.js — 상세 대화상자
- site/content.js — 공개 데이터. 소개 요약은 site/js/scenes.js에도 있다.
- site/img — 압축 이미지. private — 로컬 생성 원본. tests/output — 로컬 검증 화면
- docs/design.md — 장면과 에셋. docs/release.md — 권리와 검증 기록

## 자료 교체
site/content.js의 projects 각 객체에 text, role, contribution, tools 문자열을 추가한다. images는 [상대 경로, 설명] 쌍의 배열로 첫 장이 대표 이미지다. links는 [버튼 이름, HTTPS 주소] 배열로 배포, 기획서, Figma 및 뚜벅 프로토타입을 연결한다. archive의 images와 videos([제목, 상대 경로] 배열)는 배열 순서대로 표시한다. 공개 이미지 WebP 및 영상 MP4, 이력서 PDF는 site/media에 승인 후 추가하고 media/파일명 경로를 쓴다. 로컬 서버는 영문 소문자·숫자·밑줄·하이픈 경로를 지원한다. profile에 공개용 email, phone, resume 경로와 certificates를 입력한다. 영상과 PDF는 기본 Git 제외 대상이다. 승인 후 배포본에 포함되었는지 개별 확인한다.

## 배포 전
외부 공개는 별도 승인 후 진행한다. site 폴더 내용만 정적 호스팅 루트로 사용한다. GitHub Pages는 site 내용만 게시 산출물로 지정하거나 Vercel에서 site를 루트로 지정한다. 빌드 불필요. 하위 경로와 도메인에 대응하도록 상대 주소를 사용했다. 사용자 도메인은 호스팅에 등록하고 제공되는 DNS 값을 적용한 뒤 HTTPS와 경로를 재검증한다. 루트 전체나 private를 업로드하지 않는다. 변경 후 압축본은 PowerShell에서 `Compress-Archive -Path site/* -DestinationPath portfolio.zip -Force`로 갱신한다.

## 검증
서버 구동 중 Edge 환경에서 `npm ci --ignore-scripts` 후 `node tests/check.cjs`, `node tests/media.cjs`. tests/compress.cjs는 로컬 private PNG를 다시 WebP로 인코딩할 때만 실행한다.
