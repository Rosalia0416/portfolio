# 구은영 포트폴리오

HTML, CSS, JavaScript로 만든 반응형 개인 포트폴리오입니다.

## 주요 기능

- Hero, About, Skills, Projects, Contact 섹션과 모바일 네비게이션
- 시스템 테마 감지와 다크 모드 설정 저장, 스크롤에 따른 헤더와 맨 위로 이동 버튼
- 스크롤 위치에 맞춰 현재 섹션을 네비게이션에서 표시
- 키보드 사용자를 위한 본문 바로가기 링크
- 화면에 나타날 때 섹션 애니메이션 (움직임 줄이기 설정 존중)
- 문의 폼 필수 입력·이메일 형식 검사와 메시지 글자 수 안내
- GitHub 공개 저장소를 불러오는 프로젝트 카드와 로딩·오류·빈 상태
- 프로젝트 이름·설명 검색과 프로그래밍 언어별 필터
- Hero 제목 타이핑 효과 (움직임 줄이기 설정에서는 생략)

## 사용 기술

- HTML5
- CSS3 (반응형 레이아웃, Flexbox, Grid, CSS 변수)
- 순수 JavaScript (DOM 이벤트, Intersection Observer, Fetch API)
- GitHub REST API

## 개발 환경

VS Code + Live Server로 개발합니다.

## 실행 방법

저장소를 내려받은 뒤 VS Code에서 `index.html`을 Live Server로 엽니다. 프로젝트 목록을 불러오려면 인터넷 연결이 필요합니다.

## 배포

[GitHub Pages에서 포트폴리오 보기](https://rosalia0416.github.io/portfolio/)

## 화면 미리보기

### 데스크톱

![데스크톱 포트폴리오 화면](images/desktop.png)

### 모바일

![모바일 포트폴리오 화면](images/mobile.png)

### 다크 모드

![다크 모드 포트폴리오 화면](images/dark.png)

## 동작 기준

- 네비게이션 스타일 변경: 스크롤 60px 이상
- 맨 위로 이동 버튼 표시: 스크롤 300px 이상
- 섹션 등장 애니메이션: Intersection Observer 임계값 0.2

## 프로젝트 구조

```text
portfolio/
├── css/
│   └── style.css
├── images/
│   ├── profile.svg
│   ├── desktop.png
│   ├── mobile.png
│   └── dark.png
├── js/
│   └── main.js
├── index.html
└── README.md
```
