# 🏠 MetaOffice - AI 기반 메타버스 오피스 & 스터디 플랫폼

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

걷고, 만나고, 대화하는 실감형 협업 공간. 공간 기반 화상회의, AI 스마트 서기, Lo-Fi 집중 모드를 제공합니다.

## ✨ 주요 기능

### 🗺️ Phaser.js 2D 메타버스 맵
- 2D 타일 기반 맵 탐색
- WASD/방향키 이동, Shift 달리기
- 공간별 자동 기능 트리거 (회의실 → 화상통화, 포커스 존 → 집중모드)
- 미니맵 및 빠른 이동 버튼

### 🎥 공간 기반 화상회의 (WebRTC)
- 회의실 입장 시 자동 화상통화 연결
- 로컬/원격 비디오 스트림
- 음소거, 카메라 끄기, 화면 공유
- P2P 연결로 빠른 통신

### 🤖 AI 스마트 서기
- Web Speech API 기반 실시간 STT
- 자동 회의록 생성
- AI 요약 (API 연동 시)
- 내보내기 기능

### 📋 협업 화이트보드
- 실시간 드로잉
- 펜, 형광펜, 지우개, 텍스트, 도형 도구
- 색상 팔레트 및 굵기 조절
- 이미지로 저장

### 🎧 Lo-Fi 집중 모드
- 포모도로 타이머 (25분, 45분, 60분, 90분)
- Lo-Fi Beats, 빗소리, 카페 소음, 벽난로, 자연 소리, 백색 소음
- 뮤직 비주얼라이저
- 집중 완료 알림

### 👥 실시간 멀티플레이어
- Socket.io 기반 실시간 위치 동기화
- 다른 유저 아바타 표시
- 실시간 채팅
- 회의실/포커스 존 참여자 목록

## 🚀 시작하기

### 필수 요구사항
- Node.js 18+
- npm 9+

### 설치

```bash
# 저장소 클론
cd metaverse-office

# 프론트엔드 의존성 설치
npm install

# 서버 의존성 설치
cd server
npm install
cd ..
```

### 실행

#### 개발 모드 (프론트엔드 + 서버)

**터미널 1 - 서버:**
```bash
npm run dev:server
```

**터미널 2 - 프론트엔드:**
```bash
npm run dev
```

#### 접속
- 프론트엔드: http://localhost:5173
- 서버: http://localhost:3001

## 🛠️ 기술 스택

### 프론트엔드
- **React 19** + Vite
- **Phaser.js 3** - 2D 게임 엔진
- **Zustand** - 상태 관리
- **Framer Motion** - 애니메이션
- **WebRTC** - 실시간 영상 통신
- **Web Speech API** - 음성 인식

### 백엔드
- **Node.js + Express**
- **Socket.io** - 실시간 통신
- **WebRTC Signaling** - P2P 연결 중개

### 스타일
- **Vanilla CSS** + CSS Variables
- **Glassmorphism** 디자인
- **Lo-Fi Cozy** 테마

## 📁 프로젝트 구조

```
metaverse-office/
├── public/                  # 정적 파일
├── server/                  # 백엔드 서버
│   ├── index.js             # Socket.io 서버
│   └── package.json
├── src/
│   ├── components/
│   │   ├── AI/              # AI 비서 컴포넌트
│   │   ├── FocusZone/       # 집중 모드 컴포넌트
│   │   ├── Map/             # Phaser 게임 래퍼
│   │   ├── UI/              # 헤더, 로그인 등
│   │   ├── VideoCall/       # 화상통화 컴포넌트
│   │   └── Whiteboard/      # 화이트보드 컴포넌트
│   ├── game/
│   │   ├── config/          # Phaser 설정
│   │   └── scenes/          # Phaser 씬 (Boot, Main, UI)
│   ├── hooks/
│   │   ├── useLoFiAudio.js  # Lo-Fi 오디오 훅
│   │   ├── useMultiplayer.js # 멀티플레이어 훅
│   │   └── useWebRTC.js     # WebRTC 훅
│   ├── store/
│   │   └── useStore.js      # Zustand 전역 상태
│   ├── utils/
│   │   └── socketService.js # Socket.io 클라이언트
│   ├── App.jsx
│   ├── App.css
│   ├── index.css            # 글로벌 스타일 & 디자인 시스템
│   └── main.jsx
├── index.html
├── package.json
└── README.md
```

## 🎮 조작법

| 키 | 동작 |
|---|---|
| W / ↑ | 위로 이동 |
| A / ← | 왼쪽으로 이동 |
| S / ↓ | 아래로 이동 |
| D / → | 오른쪽으로 이동 |
| Shift | 달리기 |

## 🔮 향후 계획

- [ ] 실제 AI API 연동 (GPT 요약)
- [ ] 음성 채팅 (WebRTC 오디오)
- [ ] 캐릭터 스프라이트 애니메이션
- [ ] Tiled 맵 에디터 연동
- [ ] 사용자 인증 (OAuth)
- [ ] 방 생성/참여 기능
- [ ] 모바일 반응형 개선

## 📄 라이센스

MIT License - 자유롭게 사용, 수정, 배포할 수 있습니다.

---

Made with 💜 by MetaOffice Team
