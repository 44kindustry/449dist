# 449 DIST. — 운영 가이드

이 공개 저장소는 배포 홈페이지 및 공개 버전 메타데이터 전용이다. 기존 README는 유지한다.
개발 소스, 내부 구성, 비밀번호, API 토큰, Supabase 서비스 역할 키/인쇄 데이터는 절대 커밋하거나 Release에 첨부하지 않는다. .gitignore는 보조 장치일 뿐이며 공개 이력에서 비밀을 지울 수 있다는 보장이 없다. 배포물 내부의 설정과 로그도 확인한다.

## GitHub Pages
Settings → Pages → Build and deployment → Source: Deploy from a branch → main → / (root) → Save.
예상 홈페이지: https://44kindustry.github.io/449dist/
정적 HTML/CSS/JS만 사용한다. .nojekyll 포함. Pages가 활성화되기 전에는 위 주소가 열리지 않을 수 있다.

## PrintBridge 독립 릴리스
서버: printbridge-server-v2.0.1
클라이언트: printbridge-client-v2.0.1
각 제품의 태그는 제품 ID + -v + 숫자 버전(예: 2.0.1)으로 지정한다. 저장소 전체의 latest 릴리스는 사용하지 않는다.
설치 EXE 이름: printbridge-server-setup.exe / printbridge-client-setup.exe
업데이트 ZIP 이름: printbridge-server-update.zip / printbridge-client-update.zip
각 새 버전은 새 태그를 사용한다. 이미 공개한 버전의 바이너리는 재사용/교체하지 않는다.

1. 신뢰할 수 있는 빌드 환경에서 제품별 EXE와 ZIP을 생성하고 테스트한다. 비밀정보 포함 여부를 검사한다.
2. GitHub Releases에서 해당 제품의 새 태그로 Release를 작성하고 실제 파일을 첨부한다. draft나 prerelease가 아닌 정식 Release로 게시한다.
3. 실제 파일 다운로드 및 SHA-256(Windows PowerShell Get-FileHash -Algorithm SHA256), 파일 바이트 수를 확인한다.
4. 해당 제품의 programs/<product-id>/version.json만 업데이트한다. schemaVersion=1, channel=stable, status=ready, version="2.0.1", publishedAt=ISO 8601 UTC, releaseTag=해당 태그, assets.installer 및 assets.update는 각각 아래 형식이다. 없는 자산은 null 유지. releaseNotes는 공개 설명 문자열 또는 null.
5. Pages 반영 후 홈페이지, 고정 다운로드 링크, JSON, 실제 파일 다운로드 및 해시를 검증한다. 등록 전에 ready로 변경하지 않는다.

자산 형식: {"name":"printbridge-server-setup.exe","url":"https://github.com/44kindustry/449dist/releases/download/printbridge-server-v2.0.1/printbridge-server-setup.exe","sha256":"실제 파일의 64자리 16진수 SHA-256","sizeBytes":실제 파일 바이트 수}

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
