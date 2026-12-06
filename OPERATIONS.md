# 449 DIST. — 운영 가이드

이 공개 저장소는 배포 홈페이지 및 공개 버전 메타데이터 전용이다. 기존 README는 유지한다.
개발 소스, 내부 구성, 비밀번호, API 토큰, Supabase 서비스 역할 키/인쇄 데이터는 절대 커밋하거나 Release에 첨부하지 않는다. .gitignore는 보조 장치일 뿐이며 공개 이력에서 비밀을 지울 수 있다는 보장이 없다. 배포물 내부의 설정과 로그도 확인한다.

## GitHub Pages
Settings → Pages → Build and deployment → Source: Deploy from a branch → main → / (root) → Save.
예상 홈페이지: https://44kindustry.github.io/449dist/
정적 HTML/CSS/JS만 사용한다. .nojekyll 포함. Pages가 활성화되기 전에는 위 주소가 열리지 않을 수 있다.

## 릴리스 자동 감지
홈페이지와 고정 다운로드 페이지는 공개 GitHub Releases API를 직접 조회한다. 브라우저에 토큰을 넣지 않는다. 정식 릴리스만 사용하며 제품별로 유효한 첨부 파일이 있는 가장 높은 숫자 버전을 선택한다. API 오류 시 다운로드를 비활성화한다.
- 통합 태그: printbridge-v2.0.1 (서버/클라이언트 파일명을 구분)
- 독립 태그: printbridge-server-v2.0.2 / printbridge-client-v2.0.2
- 기타 제품: <product-id>-v<major.minor.patch>
- 권장 파일명: <product-id>-setup.exe / <product-id>-update.zip
- 기존 서버 파일명 PrintBridgeServer_Setup_v2.0.1.exe 및 클라이언트 파일명 449Industries_PrintBridge_Setup_v2_0_1.exe도 지원한다. 버전 숫자는 태그와 일치해야 한다.
- GitHub가 제공하는 SHA-256 digest, 크기, uploaded 상태, 정확한 저장소 다운로드 URL이 모두 유효한 파일만 활성화한다.
- ZIP 없는 경우 ZIP 버튼은 준비 중 유지. EXE와 ZIP은 같은 제품/같은 릴리스 버전을 사용하며 다른 버전의 파일을 혼합하지 않는다.
새 정식 릴리스에 파일을 업로드하면 홈페이지를 새로 열거나 새로고침할 때 자동 반영된다. 공개 API 요청 한도/오류 시 잠시 후 재시도한다. version.json은 자동 생성 스냅샷으로 사용하며 웹 페이지는 이에 의존하지 않는다.
릴리스 파일은 공개 전 비밀정보 검사와 실제 설치/업데이트 테스트를 수행한다. 이미 공개한 버전의 파일을 덮어쓰지 않는다.

## 고정 주소
버전 JSON: https://44kindustry.github.io/449dist/programs/printbridge-server/version.json
클라이언트: https://44kindustry.github.io/449dist/programs/printbridge-client/version.json
설치 다운로드 페이지: https://44kindustry.github.io/449dist/download.html?product=printbridge-server&asset=installer
업데이트 다운로드 페이지: https://44kindustry.github.io/449dist/download.html?product=printbridge-server&asset=update
클라이언트는 product=printbridge-client로 변경한다. 위 다운로드 페이지는 브라우저용 JS 리디렉션이며 직접 바이너리 URL은 버전별로 바뀐다. 프로그램 업데이터는 반드시 JSON을 사용한다.

## 자동 업데이트 연동 계약 (향후 구현)
제품별 JSON을 캐시 없이 HTTPS로 조회한다. productId/channel/schemaVersion 확인 후 status=ready이고 version이 설치 버전보다 높을 때만 업데이트한다. 숫자 세그먼트로 버전을 비교한다. assets.update가 없으면 자동 업데이트하지 않는다. minimumUpdaterVersion이 설정되면 호환성 확인. URL의 호스트/저장소/제품 태그/파일명 검증, 크기와 SHA-256 일치 확인, 가능한 경우 Authenticode 및 신뢰된 서명 검증, ZIP 경로 탈출 방지, 임시 폴더 전개, 프로그램 종료 후 원자적 교체, 데이터/설정 보호와 백업/롤백, 재시작 및 로그 기록을 구현한다. SHA-256만으로 배포 계정 탈취를 방지할 수 없으므로 서명 검증을 권장한다.
현재 저장소는 계약만 제공하며 실행 프로그램의 자동 업데이트 구현은 포함하지 않는다.

## 역할 분리
GitHub: 공개 배포 파일, 메타데이터 및 배포 페이지. Supabase: PrintBridge 인쇄 데이터 전송 전용. 이 저장소에서 Supabase 연결 또는 데이터베이스 변경을 하지 않는다.

## 확장
catalog.json에 제품을 등록하고 programs/<id>/version.json을 작성하면 홈페이지에 자동 표시된다. 새 제품은 preparing 및 null 자산으로 시작한다. 다운로드 가능한 것으로 표시하려면 검증된 릴리스와 자산을 등록한다.
