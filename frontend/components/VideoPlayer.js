'use client';

import { useEffect, useRef } from 'react';
import Hls from 'hls.js';

const REPORT_INTERVAL_MS = 15000;

export default function VideoPlayer({ src, resumeSeconds = 0, onProgress, onFatalError }) {
    const videoRef = useRef(null);
    const hlsRef = useRef(null);
    const onProgressRef = useRef(onProgress);
    onProgressRef.current = onProgress;

    useEffect(() => {
        const video = videoRef.current;
        if (!video || !src) return;

        let fatalErrorHandled = false;

        const resumeIfNeeded = () => {
            if (resumeSeconds > 1 && resumeSeconds < (video.duration || Infinity) - 5) {
                video.currentTime = resumeSeconds;
            }
        };

        if (Hls.isSupported()) {
            const hls = new Hls();
            hlsRef.current = hls;
            hls.loadSource(src);
            hls.attachMedia(video);
            hls.on(Hls.Events.MANIFEST_PARSED, resumeIfNeeded);
            hls.on(Hls.Events.ERROR, (event, data) => {
                console.error('[hls.js error]', data.type, data.details, data.fatal ? '(FATAL)' : '');
                if (data.fatal && !fatalErrorHandled) {
                    // bufferAddCodecError / bufferIncompatibleCodecsError mean this
                    // specific release's audio/video codec isn't decodable by this
                    // browser - no amount of retrying the same source will help.
                    fatalErrorHandled = true;
                    onFatalError?.(data.details);
                }
            });
        } else if (video.canPlayType('application/vnd.apple.mpegurl')) {
            video.src = src;
            video.addEventListener('loadedmetadata', resumeIfNeeded, { once: true });
        }

        const report = () => {
            if (video.duration > 0) {
                onProgressRef.current?.(video.currentTime, video.duration);
            }
        };

        const interval = setInterval(() => {
            if (!video.paused) report();
        }, REPORT_INTERVAL_MS);

        video.addEventListener('pause', report);
        window.addEventListener('beforeunload', report);

        return () => {
            report();
            clearInterval(interval);
            video.removeEventListener('pause', report);
            window.removeEventListener('beforeunload', report);
            if (hlsRef.current) {
                hlsRef.current.destroy();
                hlsRef.current = null;
            }
            video.removeAttribute('src');
            video.load();
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [src]);

    return (
        <video
            ref={videoRef}
            controls
            autoPlay
            className="w-full aspect-video bg-black rounded"
        />
    );
}
