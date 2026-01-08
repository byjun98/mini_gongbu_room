import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import useStore from '../../store/useStore';
import './AISecretary.css';

const AISecretary = () => {
    const [isExpanded, setIsExpanded] = useState(false);
    const [isListening, setIsListening] = useState(false);
    const [recognition, setRecognition] = useState(null);
    const [liveTranscript, setLiveTranscript] = useState('');
    const transcriptRef = useRef(null);

    const {
        videoCall,
        aiAssistant,
        setAIRecording,
        addTranscript,
        setAISummary,
        setAIProcessing,
        clearTranscript,
    } = useStore();

    const { isActive: isCallActive } = videoCall;
    const { isRecording, transcript, summary, isProcessing } = aiAssistant;

    // Web Speech API 초기화
    useEffect(() => {
        if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
            const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
            const recognitionInstance = new SpeechRecognition();

            recognitionInstance.continuous = true;
            recognitionInstance.interimResults = true;
            recognitionInstance.lang = 'ko-KR';

            recognitionInstance.onresult = (event) => {
                let interimTranscript = '';
                let finalTranscript = '';

                for (let i = event.resultIndex; i < event.results.length; i++) {
                    const transcript = event.results[i][0].transcript;
                    if (event.results[i].isFinal) {
                        finalTranscript += transcript;
                    } else {
                        interimTranscript += transcript;
                    }
                }

                setLiveTranscript(interimTranscript);

                if (finalTranscript) {
                    addTranscript(finalTranscript);
                    setLiveTranscript('');
                }
            };

            recognitionInstance.onerror = (event) => {
                console.error('Speech recognition error:', event.error);
                if (event.error === 'not-allowed') {
                    alert('마이크 권한이 필요합니다.');
                }
            };

            recognitionInstance.onend = () => {
                if (isRecording) {
                    recognitionInstance.start(); // 자동 재시작
                } else {
                    setIsListening(false);
                }
            };

            setRecognition(recognitionInstance);
        }
    }, []);

    // 녹음 상태 변경 처리
    useEffect(() => {
        if (recognition) {
            if (isRecording && !isListening) {
                try {
                    recognition.start();
                    setIsListening(true);
                } catch (e) {
                    console.error('Recognition start error:', e);
                }
            } else if (!isRecording && isListening) {
                recognition.stop();
                setIsListening(false);
            }
        }
    }, [isRecording, recognition, isListening]);

    // 스크롤 자동 이동
    useEffect(() => {
        if (transcriptRef.current) {
            transcriptRef.current.scrollTop = transcriptRef.current.scrollHeight;
        }
    }, [transcript, liveTranscript]);

    const handleToggleRecording = () => {
        setAIRecording(!isRecording);
    };

    const handleGenerateSummary = async () => {
        if (transcript.length === 0) {
            alert('요약할 회의 내용이 없습니다.');
            return;
        }

        setAIProcessing(true);

        // 실제 AI API 연동 시 여기서 요청을 보냄
        // 데모용으로 간단한 요약 생성
        setTimeout(() => {
            const fullText = transcript.map(t => t.text).join(' ');
            const wordCount = fullText.split(' ').length;

            const mockSummary = `
📋 **회의 요약**

📅 일시: ${new Date().toLocaleString('ko-KR')}
⏱️ 발언 횟수: ${transcript.length}회
📊 총 발언량: 약 ${wordCount}단어

---

**📌 주요 논의 사항**
${transcript.slice(0, 3).map((t, i) => `${i + 1}. "${t.text.slice(0, 50)}..."`).join('\n')}

---

**✅ 다음 단계 (Action Items)**
1. 추가 논의 필요한 사항 정리
2. 관련 자료 준비
3. 다음 회의 일정 조율

---

*이 요약은 AI가 자동으로 생성했습니다.*
      `.trim();

            setAISummary(mockSummary);
            setAIProcessing(false);
        }, 2000);
    };

    const handleExportTranscript = () => {
        const content = transcript.map(t =>
            `[${new Date(t.timestamp).toLocaleTimeString('ko-KR')}] ${t.text}`
        ).join('\n');

        const fullContent = `
회의록
생성일시: ${new Date().toLocaleString('ko-KR')}

=== 대화 내용 ===
${content}

=== AI 요약 ===
${summary || '요약 없음'}
    `.trim();

        const blob = new Blob([fullContent], { type: 'text/plain;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `meeting-notes-${Date.now()}.txt`;
        link.click();
        URL.revokeObjectURL(url);
    };

    const handleClear = () => {
        if (window.confirm('회의록을 모두 삭제하시겠습니까?')) {
            clearTranscript();
        }
    };

    const formatTime = (timestamp) => {
        return new Date(timestamp).toLocaleTimeString('ko-KR', {
            hour: '2-digit',
            minute: '2-digit',
        });
    };

    // 화상통화 중이 아니면 표시하지 않음
    if (!isCallActive) return null;

    return (
        <motion.div
            className={`ai-secretary-panel ${isExpanded ? 'expanded' : 'minimized'}`}
            initial={{ opacity: 0, x: -100 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -100 }}
        >
            {/* Header */}
            <div className="ai-header" onClick={() => setIsExpanded(!isExpanded)}>
                <div className="ai-title">
                    <motion.span
                        className="ai-icon"
                        animate={{
                            rotate: isRecording ? [0, 10, -10, 0] : 0,
                        }}
                        transition={{
                            duration: 0.5,
                            repeat: isRecording ? Infinity : 0,
                        }}
                    >
                        🤖
                    </motion.span>
                    <span>AI 스마트 서기</span>
                </div>
                <div className="ai-status">
                    {isRecording && (
                        <motion.span
                            className="recording-indicator"
                            animate={{ opacity: [1, 0.5, 1] }}
                            transition={{ duration: 1.5, repeat: Infinity }}
                        >
                            ● REC
                        </motion.span>
                    )}
                    <span className="expand-icon">{isExpanded ? '▼' : '▲'}</span>
                </div>
            </div>

            <AnimatePresence>
                {isExpanded && (
                    <motion.div
                        className="ai-content"
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.3 }}
                    >
                        {/* Record Controls */}
                        <div className="ai-controls">
                            <motion.button
                                className={`control-btn record ${isRecording ? 'active' : ''}`}
                                onClick={handleToggleRecording}
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                            >
                                {isRecording ? '⏹️ 녹음 중지' : '🎙️ 녹음 시작'}
                            </motion.button>
                            <motion.button
                                className="control-btn summarize"
                                onClick={handleGenerateSummary}
                                disabled={isProcessing || transcript.length === 0}
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                            >
                                {isProcessing ? '⏳ 생성 중...' : '✨ AI 요약'}
                            </motion.button>
                        </div>

                        {/* Transcript */}
                        <div className="ai-section">
                            <div className="section-header">
                                <h4>📝 실시간 대화</h4>
                                <span className="transcript-count">{transcript.length}개 발언</span>
                            </div>
                            <div className="transcript-container" ref={transcriptRef}>
                                {transcript.length === 0 && !liveTranscript ? (
                                    <div className="transcript-empty">
                                        <span>🎤</span>
                                        <p>녹음을 시작하면 대화가 여기에 표시됩니다</p>
                                    </div>
                                ) : (
                                    <>
                                        {transcript.map((item, index) => (
                                            <motion.div
                                                key={index}
                                                className="transcript-item"
                                                initial={{ opacity: 0, y: 10 }}
                                                animate={{ opacity: 1, y: 0 }}
                                            >
                                                <span className="transcript-time">
                                                    {formatTime(item.timestamp)}
                                                </span>
                                                <span className="transcript-text">{item.text}</span>
                                            </motion.div>
                                        ))}
                                        {liveTranscript && (
                                            <motion.div
                                                className="transcript-item live"
                                                animate={{ opacity: [0.5, 1, 0.5] }}
                                                transition={{ duration: 1.5, repeat: Infinity }}
                                            >
                                                <span className="transcript-time">지금</span>
                                                <span className="transcript-text">{liveTranscript}</span>
                                            </motion.div>
                                        )}
                                    </>
                                )}
                            </div>
                        </div>

                        {/* Summary */}
                        {summary && (
                            <div className="ai-section summary-section">
                                <div className="section-header">
                                    <h4>✨ AI 요약</h4>
                                </div>
                                <div className="summary-content">
                                    {summary.split('\n').map((line, index) => (
                                        <p key={index}>{line}</p>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Action Buttons */}
                        <div className="ai-actions">
                            <button className="action-btn" onClick={handleExportTranscript}>
                                📥 내보내기
                            </button>
                            <button className="action-btn danger" onClick={handleClear}>
                                🗑️ 삭제
                            </button>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </motion.div>
    );
};

export default AISecretary;
