/**
 * Audio Player Component - مكون مشغل الصوت
 * Graduation VIP Website
 * Requirements: 6.1, 6.2, 6.4, 6.5, 6.6
 */

const AudioPlayer = (function() {
    'use strict';
    
    let audioElement = null;
    let containerId = null;
    let currentSubdomain = null;
    
    /**
     * تهيئة مشغل الصوت
     * @param {string} audioData - بيانات الصوت (base64 data URL)
     * @param {string} elementId - معرف العنصر الحاوي
     * @param {boolean} autoplay - التشغيل التلقائي
     * @param {string} subdomain - النطاق الفرعي (لحفظ الحالة)
     * @returns {Object} { success: boolean, error?: string }
     */
    function init(audioData, elementId, autoplay = true, subdomain = null) {
        containerId = elementId;
        currentSubdomain = subdomain;
        
        const container = document.getElementById(elementId);
        if (!container) {
            return {
                success: false,
                error: 'العنصر الحاوي غير موجود'
            };
        }
        
        // إذا لم تكن هناك بيانات صوتية، لا تعرض المشغل
        if (!audioData) {
            container.innerHTML = '';
            return { success: true };
        }
        
        // إنشاء عنصر الصوت
        audioElement = new Audio(audioData);
        audioElement.loop = true; // تكرار التشغيل
        audioElement.volume = 0.5; // مستوى الصوت 50%
        
        // استرجاع حالة التشغيل من sessionStorage
        const savedState = getSavedPlaybackState();
        const shouldAutoplay = savedState !== null ? savedState : autoplay;
        
        // بناء واجهة المشغل
        container.innerHTML = `
            <div class="audio-player">
                <button class="audio-player-toggle" id="audio-toggle-btn" aria-label="تشغيل/إيقاف">
                    <span class="audio-icon audio-icon-play">▶</span>
                    <span class="audio-icon audio-icon-pause" style="display: none;">⏸</span>
                </button>
                <div class="audio-player-info">
                    <span class="audio-player-label">موسيقى الخلفية</span>
                </div>
                <div class="audio-player-volume">
                    <input type="range" min="0" max="100" value="50" class="audio-volume-slider" id="audio-volume-slider" aria-label="مستوى الصوت">
                </div>
            </div>
        `;
        
        // إضافة مستمعي الأحداث
        const toggleBtn = document.getElementById('audio-toggle-btn');
        const volumeSlider = document.getElementById('audio-volume-slider');
        
        if (toggleBtn) {
            toggleBtn.addEventListener('click', togglePlayback);
        }
        
        if (volumeSlider) {
            volumeSlider.addEventListener('input', (e) => {
                setVolume(e.target.value / 100);
            });
        }
        
        // التشغيل التلقائي إذا كان مطلوباً
        if (shouldAutoplay) {
            // استخدام setTimeout للسماح بتفاعل المستخدم أولاً
            setTimeout(() => {
                play();
            }, 500);
        }
        
        return { success: true };
    }
    
    /**
     * تشغيل الصوت
     */
    function play() {
        if (!audioElement) {
            return;
        }
        
        audioElement.play().then(() => {
            updatePlaybackUI(true);
            savePlaybackState(true);
        }).catch(error => {
            console.warn('فشل تشغيل الصوت:', error);
            // المتصفحات الحديثة تتطلب تفاعل المستخدم أولاً
        });
    }
    
    /**
     * إيقاف الصوت
     */
    function pause() {
        if (!audioElement) {
            return;
        }
        
        audioElement.pause();
        updatePlaybackUI(false);
        savePlaybackState(false);
    }
    
    /**
     * تبديل حالة التشغيل
     */
    function togglePlayback() {
        if (!audioElement) {
            return;
        }
        
        if (audioElement.paused) {
            play();
        } else {
            pause();
        }
    }
    
    /**
     * تعيين مستوى الصوت
     * @param {number} level - مستوى الصوت (0.0 - 1.0)
     */
    function setVolume(level) {
        if (!audioElement) {
            return;
        }
        
        // التأكد من أن المستوى بين 0 و 1
        const volume = Math.max(0, Math.min(1, level));
        audioElement.volume = volume;
    }
    
    /**
     * تحديث واجهة المستخدم لحالة التشغيل
     * @param {boolean} isPlaying - هل الصوت يعمل
     */
    function updatePlaybackUI(isPlaying) {
        const playIcon = document.querySelector('.audio-icon-play');
        const pauseIcon = document.querySelector('.audio-icon-pause');
        
        if (playIcon && pauseIcon) {
            if (isPlaying) {
                playIcon.style.display = 'none';
                pauseIcon.style.display = 'inline';
            } else {
                playIcon.style.display = 'inline';
                pauseIcon.style.display = 'none';
            }
        }
    }
    
    /**
     * حفظ حالة التشغيل في sessionStorage
     * @param {boolean} isPlaying - هل الصوت يعمل
     */
    function savePlaybackState(isPlaying) {
        if (!currentSubdomain) {
            return;
        }
        
        try {
            const key = `audio_state_${currentSubdomain}`;
            sessionStorage.setItem(key, isPlaying ? 'playing' : 'paused');
        } catch (error) {
            console.warn('فشل حفظ حالة التشغيل:', error);
        }
    }
    
    /**
     * استرجاع حالة التشغيل من sessionStorage
     * @returns {boolean|null} حالة التشغيل أو null إذا لم تكن محفوظة
     */
    function getSavedPlaybackState() {
        if (!currentSubdomain) {
            return null;
        }
        
        try {
            const key = `audio_state_${currentSubdomain}`;
            const state = sessionStorage.getItem(key);
            
            if (state === 'playing') {
                return true;
            } else if (state === 'paused') {
                return false;
            }
            
            return null;
        } catch (error) {
            console.warn('فشل استرجاع حالة التشغيل:', error);
            return null;
        }
    }
    
    /**
     * الحصول على حالة المشغل
     * @returns {Object} { playing: boolean, volume: number }
     */
    function getStatus() {
        if (!audioElement) {
            return {
                playing: false,
                volume: 0.5
            };
        }
        
        return {
            playing: !audioElement.paused,
            volume: audioElement.volume
        };
    }
    
    /**
     * تدمير المشغل وتنظيف الموارد
     */
    function destroy() {
        if (audioElement) {
            audioElement.pause();
            audioElement.src = '';
            audioElement = null;
        }
        
        if (containerId) {
            const container = document.getElementById(containerId);
            if (container) {
                container.innerHTML = '';
            }
        }
    }
    
    // واجهة برمجية عامة
    return {
        init,
        play,
        pause,
        togglePlayback,
        setVolume,
        getStatus,
        destroy
    };
})();
