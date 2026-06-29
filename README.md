# 학교 급식 조회 웹 앱

NEIS Open API를 이용한 학교 급식 조회 웹 애플리케이션입니다.

## 기능

- ✅ 시도교육청 선택 (17개 교육청)
- ✅ 학교명으로 검색
- ✅ 선택한 날짜 기준 주간 급식 정보 조회 (월~금)
- ✅ 중식 정보 표시
- ✅ 에러 처리 및 로딩 상태 표시

## 기술 스택

- React 19
- Vite 8
- Axios (API 호출)
- CSS3

## 설치 및 실행

```bash
# 의존성 설치
npm install

# 개발 서버 실행
npm run dev

# 프로덕션 빌드
npm run build

# 빌드 결과 미리보기
npm run preview
```

## 프로젝트 구조

```
src/
├── main.jsx                 # 진입점
├── App.jsx                 # 메인 컴포넌트
├── App.css                 # 스타일
├── index.css               # 전역 스타일
├── api/
│   └── neis.js            # NEIS API 호출 함수
└── data/
    └── educationOffices.js # 교육청 정보
```

## API 명세

### 학교 검색
- **API**: schoolInfo
- **파라미터**: `ATPT_OFCDC_SC_CODE`, `SCHUL_NM`
- **응답**: `schoolInfo[1].row` 배열

### 급식 조회
- **API**: mealServiceDietInfo
- **파라미터**: `ATPT_OFCDC_SC_CODE`, `SD_SCHUL_CODE`, `MLSV_YMD`, `MMEAL_SC_CODE=2`
- **응답**: `mealServiceDietInfo[1].row` 배열

## 검증 완료

- ✅ 서울특별시교육청 코드: `B10`
- ✅ 오금중학교 코드: `7130197`
- ✅ schoolInfo API 파싱 검증
- ✅ mealServiceDietInfo API 파싱 검증

## 배포

Netlify에서 배포 가능하도록 구성되어 있습니다.

```bash
npm run build
# netlify.toml 파일 확인
# Netlify에서 배포
```

## 라이선스

ISC
