import { create } from 'zustand';
import { v4 as uuidv4 } from 'uuid';

// 맵 존 정의
export const ZONES = {
  LOBBY: 'lobby',
  MEETING_ROOM_1: 'meeting-1',
  MEETING_ROOM_2: 'meeting-2',
  FOCUS_ZONE: 'focus',
  LOUNGE: 'lounge',
};

// 맵 타일 타입
export const TILE_TYPES = {
  FLOOR: 'floor',
  WALL: 'wall',
  MEETING: 'meeting',
  FOCUS: 'focus',
  LOUNGE: 'lounge',
  DESK: 'desk',
  DECORATION: 'decoration',
};

// 초기 맵 레이아웃 (20x15 그리드)
const MAP_WIDTH = 20;
const MAP_HEIGHT = 15;

const createInitialMap = () => {
  const map = [];
  for (let y = 0; y < MAP_HEIGHT; y++) {
    const row = [];
    for (let x = 0; x < MAP_WIDTH; x++) {
      let type = TILE_TYPES.FLOOR;
      let zone = ZONES.LOBBY;
      
      // 벽 (테두리)
      if (x === 0 || x === MAP_WIDTH - 1 || y === 0 || y === MAP_HEIGHT - 1) {
        type = TILE_TYPES.WALL;
        zone = null;
      }
      // 회의실 1 (왼쪽 상단)
      else if (x >= 2 && x <= 6 && y >= 2 && y <= 5) {
        type = TILE_TYPES.MEETING;
        zone = ZONES.MEETING_ROOM_1;
      }
      // 회의실 2 (오른쪽 상단)
      else if (x >= 13 && x <= 17 && y >= 2 && y <= 5) {
        type = TILE_TYPES.MEETING;
        zone = ZONES.MEETING_ROOM_2;
      }
      // 포커스 존 (하단 중앙)
      else if (x >= 7 && x <= 12 && y >= 10 && y <= 13) {
        type = TILE_TYPES.FOCUS;
        zone = ZONES.FOCUS_ZONE;
      }
      // 라운지 (왼쪽 하단)
      else if (x >= 2 && x <= 5 && y >= 10 && y <= 13) {
        type = TILE_TYPES.LOUNGE;
        zone = ZONES.LOUNGE;
      }
      
      row.push({ type, zone, x, y });
    }
    map.push(row);
  }
  return map;
};

// 가구 및 장식물 배치
const createFurniture = () => [
  // 회의실 1 테이블
  { id: 'table-1', type: 'table', x: 4, y: 3.5, width: 80, height: 40, zone: ZONES.MEETING_ROOM_1 },
  // 회의실 2 테이블
  { id: 'table-2', type: 'table', x: 15, y: 3.5, width: 80, height: 40, zone: ZONES.MEETING_ROOM_2 },
  // 포커스 존 책상들
  { id: 'desk-1', type: 'desk', x: 8, y: 11, width: 40, height: 30, zone: ZONES.FOCUS_ZONE },
  { id: 'desk-2', type: 'desk', x: 10, y: 11, width: 40, height: 30, zone: ZONES.FOCUS_ZONE },
  { id: 'desk-3', type: 'desk', x: 8, y: 12.5, width: 40, height: 30, zone: ZONES.FOCUS_ZONE },
  { id: 'desk-4', type: 'desk', x: 10, y: 12.5, width: 40, height: 30, zone: ZONES.FOCUS_ZONE },
  // 라운지 소파
  { id: 'sofa-1', type: 'sofa', x: 3.5, y: 11.5, width: 60, height: 30, zone: ZONES.LOUNGE },
  // 화분
  { id: 'plant-1', type: 'plant', x: 1.5, y: 1.5, width: 30, height: 30 },
  { id: 'plant-2', type: 'plant', x: 18.5, y: 1.5, width: 30, height: 30 },
  { id: 'plant-3', type: 'plant', x: 1.5, y: 13.5, width: 30, height: 30 },
  { id: 'plant-4', type: 'plant', x: 18.5, y: 13.5, width: 30, height: 30 },
];

const useStore = create((set, get) => ({
  // 사용자 정보
  user: {
    id: uuidv4(),
    name: '',
    avatar: null,
    status: 'online', // online, busy, focus
    position: { x: 10, y: 8 },
    direction: 'down',
  },
  
  // 다른 사용자들
  otherUsers: [],
  
  // 맵 데이터
  map: createInitialMap(),
  furniture: createFurniture(),
  mapSize: { width: MAP_WIDTH, height: MAP_HEIGHT },
  tileSize: 48,
  
  // 현재 존
  currentZone: ZONES.LOBBY,
  previousZone: null,
  
  // 화상 통화 상태
  videoCall: {
    isActive: false,
    roomId: null,
    participants: [],
    localStream: null,
    remoteStreams: {},
    isAudioEnabled: true,
    isVideoEnabled: true,
    isScreenSharing: false,
  },
  
  // AI 비서 상태
  aiAssistant: {
    isRecording: false,
    transcript: [],
    summary: '',
    isProcessing: false,
  },
  
  // 화이트보드 상태
  whiteboard: {
    isOpen: false,
    strokes: [],
    currentTool: 'pen',
    currentColor: '#ffffff',
    strokeWidth: 3,
  },
  
  // 포커스 모드 상태
  focusMode: {
    isActive: false,
    selectedAudio: 'lofi',
    volume: 0.5,
    timer: null,
    duration: 25 * 60, // 25분 포모도로
    remainingTime: 25 * 60,
  },
  
  // 채팅
  chat: {
    messages: [],
    isOpen: false,
    unreadCount: 0,
  },
  
  // UI 상태
  ui: {
    isLoading: false,
    showSettings: false,
    showUserList: false,
    isSidebarOpen: true,
  },
  
  // 액션들
  setUser: (userData) => set((state) => ({
    user: { ...state.user, ...userData }
  })),
  
  setUserPosition: (x, y) => {
    const state = get();
    const tile = state.map[Math.floor(y)]?.[Math.floor(x)];
    
    if (tile && tile.type !== TILE_TYPES.WALL) {
      const newZone = tile.zone || ZONES.LOBBY;
      const zoneChanged = newZone !== state.currentZone;
      
      set({
        user: { ...state.user, position: { x, y } },
        currentZone: newZone,
        previousZone: zoneChanged ? state.currentZone : state.previousZone,
      });
      
      // 존 변경 시 이벤트 트리거
      if (zoneChanged) {
        get().handleZoneChange(newZone, state.currentZone);
      }
    }
  },
  
  setUserDirection: (direction) => set((state) => ({
    user: { ...state.user, direction }
  })),
  
  handleZoneChange: (newZone, oldZone) => {
    const state = get();
    
    // 회의실 입장
    if (newZone === ZONES.MEETING_ROOM_1 || newZone === ZONES.MEETING_ROOM_2) {
      if (!state.videoCall.isActive) {
        set((state) => ({
          videoCall: {
            ...state.videoCall,
            isActive: true,
            roomId: newZone,
          }
        }));
      }
    }
    
    // 회의실 퇴장
    if ((oldZone === ZONES.MEETING_ROOM_1 || oldZone === ZONES.MEETING_ROOM_2) && 
        newZone !== ZONES.MEETING_ROOM_1 && newZone !== ZONES.MEETING_ROOM_2) {
      if (state.videoCall.isActive) {
        set((state) => ({
          videoCall: {
            ...state.videoCall,
            isActive: false,
            roomId: null,
            participants: [],
          }
        }));
      }
    }
    
    // 포커스 존 입장
    if (newZone === ZONES.FOCUS_ZONE && !state.focusMode.isActive) {
      set((state) => ({
        focusMode: {
          ...state.focusMode,
          isActive: true,
        }
      }));
    }
    
    // 포커스 존 퇴장
    if (oldZone === ZONES.FOCUS_ZONE && newZone !== ZONES.FOCUS_ZONE) {
      set((state) => ({
        focusMode: {
          ...state.focusMode,
          isActive: false,
        }
      }));
    }
  },
  
  // 다른 사용자 관리
  addOtherUser: (user) => set((state) => ({
    otherUsers: [...state.otherUsers.filter(u => u.id !== user.id), user]
  })),
  
  removeOtherUser: (userId) => set((state) => ({
    otherUsers: state.otherUsers.filter(u => u.id !== userId)
  })),
  
  updateOtherUser: (userId, updates) => set((state) => ({
    otherUsers: state.otherUsers.map(u => 
      u.id === userId ? { ...u, ...updates } : u
    )
  })),
  
  // 화상 통화 액션
  setVideoCallActive: (isActive, roomId = null) => set((state) => ({
    videoCall: { ...state.videoCall, isActive, roomId }
  })),
  
  setLocalStream: (stream) => set((state) => ({
    videoCall: { ...state.videoCall, localStream: stream }
  })),
  
  addRemoteStream: (peerId, stream) => set((state) => ({
    videoCall: {
      ...state.videoCall,
      remoteStreams: { ...state.videoCall.remoteStreams, [peerId]: stream }
    }
  })),
  
  removeRemoteStream: (peerId) => set((state) => {
    const newStreams = { ...state.videoCall.remoteStreams };
    delete newStreams[peerId];
    return { videoCall: { ...state.videoCall, remoteStreams: newStreams } };
  }),
  
  toggleAudio: () => set((state) => ({
    videoCall: { ...state.videoCall, isAudioEnabled: !state.videoCall.isAudioEnabled }
  })),
  
  toggleVideo: () => set((state) => ({
    videoCall: { ...state.videoCall, isVideoEnabled: !state.videoCall.isVideoEnabled }
  })),
  
  toggleScreenShare: () => set((state) => ({
    videoCall: { ...state.videoCall, isScreenSharing: !state.videoCall.isScreenSharing }
  })),
  
  addVideoParticipant: (participant) => set((state) => ({
    videoCall: {
      ...state.videoCall,
      participants: [...state.videoCall.participants.filter(p => p.id !== participant.id), participant]
    }
  })),
  
  removeVideoParticipant: (participantId) => set((state) => ({
    videoCall: {
      ...state.videoCall,
      participants: state.videoCall.participants.filter(p => p.id !== participantId)
    }
  })),
  
  // AI 비서 액션
  setAIRecording: (isRecording) => set((state) => ({
    aiAssistant: { ...state.aiAssistant, isRecording }
  })),
  
  addTranscript: (text) => set((state) => ({
    aiAssistant: {
      ...state.aiAssistant,
      transcript: [...state.aiAssistant.transcript, { text, timestamp: Date.now() }]
    }
  })),
  
  setAISummary: (summary) => set((state) => ({
    aiAssistant: { ...state.aiAssistant, summary }
  })),
  
  setAIProcessing: (isProcessing) => set((state) => ({
    aiAssistant: { ...state.aiAssistant, isProcessing }
  })),
  
  clearTranscript: () => set((state) => ({
    aiAssistant: { ...state.aiAssistant, transcript: [], summary: '' }
  })),
  
  // 화이트보드 액션
  setWhiteboardOpen: (isOpen) => set((state) => ({
    whiteboard: { ...state.whiteboard, isOpen }
  })),
  
  addWhiteboardStroke: (stroke) => set((state) => ({
    whiteboard: {
      ...state.whiteboard,
      strokes: [...state.whiteboard.strokes, stroke]
    }
  })),
  
  clearWhiteboard: () => set((state) => ({
    whiteboard: { ...state.whiteboard, strokes: [] }
  })),
  
  setWhiteboardTool: (tool) => set((state) => ({
    whiteboard: { ...state.whiteboard, currentTool: tool }
  })),
  
  setWhiteboardColor: (color) => set((state) => ({
    whiteboard: { ...state.whiteboard, currentColor: color }
  })),
  
  // 포커스 모드 액션
  setFocusModeActive: (isActive) => set((state) => ({
    focusMode: { ...state.focusMode, isActive }
  })),
  
  setFocusAudio: (audio) => set((state) => ({
    focusMode: { ...state.focusMode, selectedAudio: audio }
  })),
  
  setFocusVolume: (volume) => set((state) => ({
    focusMode: { ...state.focusMode, volume }
  })),
  
  setFocusTimer: (duration) => set((state) => ({
    focusMode: { ...state.focusMode, duration, remainingTime: duration }
  })),
  
  updateFocusRemainingTime: (time) => set((state) => ({
    focusMode: { ...state.focusMode, remainingTime: time }
  })),
  
  // 채팅 액션
  addChatMessage: (message) => set((state) => ({
    chat: {
      ...state.chat,
      messages: [...state.chat.messages, { ...message, id: uuidv4(), timestamp: Date.now() }],
      unreadCount: state.chat.isOpen ? state.chat.unreadCount : state.chat.unreadCount + 1
    }
  })),
  
  setChatOpen: (isOpen) => set((state) => ({
    chat: { ...state.chat, isOpen, unreadCount: isOpen ? 0 : state.chat.unreadCount }
  })),
  
  // UI 액션
  setLoading: (isLoading) => set((state) => ({
    ui: { ...state.ui, isLoading }
  })),
  
  toggleSettings: () => set((state) => ({
    ui: { ...state.ui, showSettings: !state.ui.showSettings }
  })),
  
  toggleUserList: () => set((state) => ({
    ui: { ...state.ui, showUserList: !state.ui.showUserList }
  })),
  
  toggleSidebar: () => set((state) => ({
    ui: { ...state.ui, isSidebarOpen: !state.ui.isSidebarOpen }
  })),
}));

export default useStore;
