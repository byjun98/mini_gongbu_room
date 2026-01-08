import { useState, useRef, useEffect, useCallback } from 'react';

// Lo-Fi 음악 URL (무료 스트리밍 소스)
const AUDIO_SOURCES = {
    lofi: {
        name: 'Lo-Fi Beats',
        icon: '🎵',
        // Using a royalty-free lofi beats URL
        url: 'https://stream.zeno.fm/0r0xa792kwzuv',
        type: 'stream',
    },
    rain: {
        name: '빗소리',
        icon: '🌧️',
        // Rain ambient sound
        url: 'https://mcdn.podbean.com/mf/web/4q5y8k/rain_sounds.mp3',
        type: 'audio',
        fallbackFrequency: 200, // For oscillator fallback
    },
    cafe: {
        name: '카페 소음',
        icon: '☕',
        url: 'https://stream.zeno.fm/p4njt5wf9f8uv',
        type: 'stream',
    },
    fireplace: {
        name: '벽난로',
        icon: '🔥',
        url: 'https://mcdn.podbean.com/mf/web/6h9gkk/fireplace_crackling.mp3',
        type: 'audio',
    },
    nature: {
        name: '자연 소리',
        icon: '🌿',
        url: 'https://mcdn.podbean.com/mf/web/rt28jb/forest_birds.mp3',
        type: 'audio',
    },
    white: {
        name: '백색 소음',
        icon: '📻',
        url: null, // Generated via Web Audio API
        type: 'generated',
    },
};

export const useLoFiAudio = () => {
    const audioRef = useRef(null);
    const audioContextRef = useRef(null);
    const noiseNodeRef = useRef(null);
    const gainNodeRef = useRef(null);

    const [currentTrack, setCurrentTrack] = useState('lofi');
    const [isPlaying, setIsPlaying] = useState(false);
    const [volume, setVolumeState] = useState(0.5);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState(null);

    // Initialize audio element
    useEffect(() => {
        audioRef.current = new Audio();
        audioRef.current.loop = true;
        audioRef.current.crossOrigin = 'anonymous';
        audioRef.current.volume = volume;

        return () => {
            if (audioRef.current) {
                audioRef.current.pause();
                audioRef.current.src = '';
            }
            if (noiseNodeRef.current) {
                noiseNodeRef.current.disconnect();
            }
            if (audioContextRef.current) {
                audioContextRef.current.close();
            }
        };
    }, []);

    // Generate white noise using Web Audio API
    const generateWhiteNoise = useCallback(() => {
        if (!audioContextRef.current) {
            audioContextRef.current = new (window.AudioContext || window.webkitAudioContext)();
        }

        const ctx = audioContextRef.current;
        const bufferSize = 2 * ctx.sampleRate;
        const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const output = noiseBuffer.getChannelData(0);

        for (let i = 0; i < bufferSize; i++) {
            output[i] = Math.random() * 2 - 1;
        }

        const whiteNoise = ctx.createBufferSource();
        whiteNoise.buffer = noiseBuffer;
        whiteNoise.loop = true;

        const gainNode = ctx.createGain();
        gainNode.gain.value = volume * 0.5; // White noise is loud, reduce it

        whiteNoise.connect(gainNode);
        gainNode.connect(ctx.destination);

        noiseNodeRef.current = whiteNoise;
        gainNodeRef.current = gainNode;

        whiteNoise.start();
    }, [volume]);

    // Stop white noise
    const stopWhiteNoise = useCallback(() => {
        if (noiseNodeRef.current) {
            noiseNodeRef.current.stop();
            noiseNodeRef.current.disconnect();
            noiseNodeRef.current = null;
        }
        if (gainNodeRef.current) {
            gainNodeRef.current.disconnect();
            gainNodeRef.current = null;
        }
    }, []);

    // Play audio
    const play = useCallback(async (trackId = currentTrack) => {
        setIsLoading(true);
        setError(null);

        const track = AUDIO_SOURCES[trackId];
        if (!track) {
            setError('트랙을 찾을 수 없습니다');
            setIsLoading(false);
            return;
        }

        // Stop any existing audio
        if (audioRef.current) {
            audioRef.current.pause();
        }
        stopWhiteNoise();

        try {
            if (track.type === 'generated') {
                // Generate white noise
                generateWhiteNoise();
                setIsPlaying(true);
            } else {
                // Play from URL
                audioRef.current.src = track.url;
                audioRef.current.volume = volume;

                await audioRef.current.play();
                setIsPlaying(true);
            }

            setCurrentTrack(trackId);
        } catch (err) {
            console.error('[Audio] Playback failed:', err);
            setError('재생에 실패했습니다. 다른 트랙을 선택해주세요.');

            // Fallback: Generate a simple tone
            if (track.type !== 'generated') {
                try {
                    generateWhiteNoise();
                    setIsPlaying(true);
                } catch (e) {
                    console.error('[Audio] Fallback failed:', e);
                }
            }
        } finally {
            setIsLoading(false);
        }
    }, [currentTrack, volume, generateWhiteNoise, stopWhiteNoise]);

    // Pause audio
    const pause = useCallback(() => {
        if (audioRef.current) {
            audioRef.current.pause();
        }
        stopWhiteNoise();
        setIsPlaying(false);
    }, [stopWhiteNoise]);

    // Toggle play/pause
    const toggle = useCallback(() => {
        if (isPlaying) {
            pause();
        } else {
            play();
        }
    }, [isPlaying, play, pause]);

    // Change track
    const changeTrack = useCallback((trackId) => {
        if (trackId === currentTrack && isPlaying) {
            return;
        }

        setCurrentTrack(trackId);
        if (isPlaying) {
            play(trackId);
        }
    }, [currentTrack, isPlaying, play]);

    // Set volume
    const setVolume = useCallback((newVolume) => {
        const clampedVolume = Math.max(0, Math.min(1, newVolume));
        setVolumeState(clampedVolume);

        if (audioRef.current) {
            audioRef.current.volume = clampedVolume;
        }
        if (gainNodeRef.current) {
            gainNodeRef.current.gain.value = clampedVolume * 0.5;
        }
    }, []);

    // Get all available tracks
    const getTracks = useCallback(() => {
        return Object.entries(AUDIO_SOURCES).map(([id, track]) => ({
            id,
            name: track.name,
            icon: track.icon,
            isPlaying: id === currentTrack && isPlaying,
        }));
    }, [currentTrack, isPlaying]);

    return {
        currentTrack,
        isPlaying,
        isLoading,
        volume,
        error,
        play,
        pause,
        toggle,
        changeTrack,
        setVolume,
        getTracks,
        tracks: AUDIO_SOURCES,
    };
};

export default useLoFiAudio;
