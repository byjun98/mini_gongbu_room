import React, { useRef, useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import useStore from '../../store/useStore';
import './Whiteboard.css';

const TOOLS = [
    { id: 'pen', icon: '✏️', name: '펜' },
    { id: 'highlighter', icon: '🖍️', name: '형광펜' },
    { id: 'eraser', icon: '🧹', name: '지우개' },
    { id: 'text', icon: '📝', name: '텍스트' },
    { id: 'shapes', icon: '⬜', name: '도형' },
];

const COLORS = [
    '#ffffff', '#ff6b6b', '#feca57', '#48dbfb',
    '#1dd1a1', '#f368e0', '#667eea', '#ff9ff3',
];

const STROKE_WIDTHS = [2, 4, 6, 10];

const Whiteboard = () => {
    const canvasRef = useRef(null);
    const containerRef = useRef(null);
    const [isDrawing, setIsDrawing] = useState(false);
    const [context, setContext] = useState(null);
    const [currentPath, setCurrentPath] = useState([]);
    const [history, setHistory] = useState([]);
    const [historyIndex, setHistoryIndex] = useState(-1);

    const {
        whiteboard,
        setWhiteboardOpen,
        setWhiteboardTool,
        setWhiteboardColor,
        addWhiteboardStroke,
        clearWhiteboard,
    } = useStore();

    const { isOpen, strokes, currentTool, currentColor, strokeWidth } = whiteboard;

    // 캔버스 초기화
    useEffect(() => {
        if (isOpen && canvasRef.current) {
            const canvas = canvasRef.current;
            const container = containerRef.current;

            canvas.width = container.clientWidth;
            canvas.height = container.clientHeight;

            const ctx = canvas.getContext('2d');
            ctx.lineCap = 'round';
            ctx.lineJoin = 'round';
            setContext(ctx);

            // 기존 스트로크 다시 그리기
            redrawCanvas(ctx, strokes);
        }
    }, [isOpen]);

    // 스트로크 변경 시 다시 그리기
    useEffect(() => {
        if (context) {
            redrawCanvas(context, strokes);
        }
    }, [strokes, context]);

    const redrawCanvas = (ctx, strokesData) => {
        if (!ctx || !canvasRef.current) return;

        ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);

        strokesData.forEach(stroke => {
            ctx.beginPath();
            ctx.strokeStyle = stroke.color;
            ctx.lineWidth = stroke.width;
            ctx.globalAlpha = stroke.tool === 'highlighter' ? 0.4 : 1;

            stroke.points.forEach((point, index) => {
                if (index === 0) {
                    ctx.moveTo(point.x, point.y);
                } else {
                    ctx.lineTo(point.x, point.y);
                }
            });

            ctx.stroke();
            ctx.globalAlpha = 1;
        });
    };

    const getCoordinates = (e) => {
        const canvas = canvasRef.current;
        const rect = canvas.getBoundingClientRect();

        if (e.touches) {
            return {
                x: e.touches[0].clientX - rect.left,
                y: e.touches[0].clientY - rect.top,
            };
        }

        return {
            x: e.clientX - rect.left,
            y: e.clientY - rect.top,
        };
    };

    const startDrawing = (e) => {
        if (currentTool === 'text' || currentTool === 'shapes') return;

        const coords = getCoordinates(e);
        setIsDrawing(true);
        setCurrentPath([coords]);

        if (context) {
            context.beginPath();
            context.moveTo(coords.x, coords.y);
            context.strokeStyle = currentTool === 'eraser' ? '#1a1025' : currentColor;
            context.lineWidth = currentTool === 'eraser' ? 20 : strokeWidth;
            context.globalAlpha = currentTool === 'highlighter' ? 0.4 : 1;
        }
    };

    const draw = (e) => {
        if (!isDrawing || !context) return;

        const coords = getCoordinates(e);
        setCurrentPath(prev => [...prev, coords]);

        context.lineTo(coords.x, coords.y);
        context.stroke();
    };

    const stopDrawing = () => {
        if (!isDrawing) return;

        setIsDrawing(false);
        context.globalAlpha = 1;

        if (currentPath.length > 1) {
            const newStroke = {
                id: Date.now(),
                tool: currentTool,
                color: currentTool === 'eraser' ? '#1a1025' : currentColor,
                width: currentTool === 'eraser' ? 20 : strokeWidth,
                points: currentPath,
            };

            addWhiteboardStroke(newStroke);

            // 히스토리 업데이트
            const newHistory = history.slice(0, historyIndex + 1);
            newHistory.push(newStroke);
            setHistory(newHistory);
            setHistoryIndex(newHistory.length - 1);
        }

        setCurrentPath([]);
    };

    const handleUndo = () => {
        if (historyIndex >= 0) {
            setHistoryIndex(historyIndex - 1);
            const newStrokes = strokes.slice(0, -1);
            useStore.setState(state => ({
                whiteboard: { ...state.whiteboard, strokes: newStrokes }
            }));
        }
    };

    const handleRedo = () => {
        if (historyIndex < history.length - 1) {
            setHistoryIndex(historyIndex + 1);
            const strokeToAdd = history[historyIndex + 1];
            addWhiteboardStroke(strokeToAdd);
        }
    };

    const handleClear = () => {
        clearWhiteboard();
        setHistory([]);
        setHistoryIndex(-1);
        if (context && canvasRef.current) {
            context.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
        }
    };

    const handleSave = () => {
        if (canvasRef.current) {
            const link = document.createElement('a');
            link.download = `whiteboard-${Date.now()}.png`;
            link.href = canvasRef.current.toDataURL();
            link.click();
        }
    };

    if (!isOpen) return null;

    return (
        <AnimatePresence>
            <motion.div
                className="whiteboard-overlay"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
            >
                <motion.div
                    className="whiteboard-panel"
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                >
                    {/* Header */}
                    <div className="whiteboard-header">
                        <div className="whiteboard-title">
                            <span>📋</span>
                            <h2>화이트보드</h2>
                        </div>
                        <div className="whiteboard-actions">
                            <button className="wb-btn" onClick={handleUndo} disabled={historyIndex < 0}>
                                ↩️ 실행취소
                            </button>
                            <button className="wb-btn" onClick={handleRedo} disabled={historyIndex >= history.length - 1}>
                                ↪️ 다시실행
                            </button>
                            <button className="wb-btn" onClick={handleClear}>
                                🗑️ 전체삭제
                            </button>
                            <button className="wb-btn save" onClick={handleSave}>
                                💾 저장
                            </button>
                            <button className="wb-btn close" onClick={() => setWhiteboardOpen(false)}>
                                ✕
                            </button>
                        </div>
                    </div>

                    {/* Toolbar */}
                    <div className="whiteboard-toolbar">
                        {/* Tools */}
                        <div className="toolbar-section">
                            <span className="section-label">도구</span>
                            <div className="tool-buttons">
                                {TOOLS.map(tool => (
                                    <motion.button
                                        key={tool.id}
                                        className={`tool-btn ${currentTool === tool.id ? 'active' : ''}`}
                                        onClick={() => setWhiteboardTool(tool.id)}
                                        whileHover={{ scale: 1.1 }}
                                        whileTap={{ scale: 0.95 }}
                                        title={tool.name}
                                    >
                                        {tool.icon}
                                    </motion.button>
                                ))}
                            </div>
                        </div>

                        {/* Colors */}
                        <div className="toolbar-section">
                            <span className="section-label">색상</span>
                            <div className="color-buttons">
                                {COLORS.map(color => (
                                    <motion.button
                                        key={color}
                                        className={`color-btn ${currentColor === color ? 'active' : ''}`}
                                        style={{ backgroundColor: color }}
                                        onClick={() => setWhiteboardColor(color)}
                                        whileHover={{ scale: 1.2 }}
                                        whileTap={{ scale: 0.95 }}
                                    />
                                ))}
                            </div>
                        </div>

                        {/* Stroke Width */}
                        <div className="toolbar-section">
                            <span className="section-label">굵기</span>
                            <div className="width-buttons">
                                {STROKE_WIDTHS.map(width => (
                                    <motion.button
                                        key={width}
                                        className={`width-btn ${strokeWidth === width ? 'active' : ''}`}
                                        onClick={() => useStore.setState(s => ({
                                            whiteboard: { ...s.whiteboard, strokeWidth: width }
                                        }))}
                                        whileHover={{ scale: 1.1 }}
                                        whileTap={{ scale: 0.95 }}
                                    >
                                        <div
                                            className="width-preview"
                                            style={{
                                                width: width * 3,
                                                height: width * 3,
                                                backgroundColor: currentColor,
                                            }}
                                        />
                                    </motion.button>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Canvas */}
                    <div
                        ref={containerRef}
                        className="whiteboard-canvas-container"
                    >
                        <canvas
                            ref={canvasRef}
                            className="whiteboard-canvas"
                            onMouseDown={startDrawing}
                            onMouseMove={draw}
                            onMouseUp={stopDrawing}
                            onMouseLeave={stopDrawing}
                            onTouchStart={startDrawing}
                            onTouchMove={draw}
                            onTouchEnd={stopDrawing}
                        />

                        {/* Touch hint */}
                        {strokes.length === 0 && (
                            <div className="canvas-hint">
                                <span>✏️</span>
                                <p>화이트보드에 자유롭게 그려보세요</p>
                                <p className="hint-sub">태블릿 펜 입력도 지원됩니다</p>
                            </div>
                        )}
                    </div>
                </motion.div>
            </motion.div>
        </AnimatePresence>
    );
};

export default Whiteboard;
