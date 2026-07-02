/* ============================================
   グローバル定義
   ============================================ */

const CONFIG = {
    ANIMATION_DURATION: 250,
    SLIDER_AUTO_PLAY: false,
    SLIDER_INTERVAL: 5000,
};

let sliderState = {
    currentIndex: 0,
    totalSlides: 0,
    autoPlayInterval: null,
};

/* ============================================
   初期化
   ============================================ */

document.addEventListener('DOMContentLoaded', () => {
    initializeSlider();
    initializeFAQ();
    initializeScrollAnimations();
    initializeHeader();
    console.log('✅ ハマキョウレックスLP初期化完了');
});

/* ============================================
   スムーススクロール
   ============================================ */

function scrollToSection(sectionId) {
    const element = document.getElementById(sectionId);
    if (element) {
        element.scrollIntoView({
            behavior: 'smooth',
            block: 'start',
        });
    }
}

/* ============================================
   スライダー（設備紹介）
   ============================================ */

function initializeSlider() {
    const sliderContainer = document.querySelector('.facility-slider__container');
    const prevBtn = document.querySelector('.facility-slider__btn--prev');
    const nextBtn = document.querySelector('.facility-slider__btn--next');
    const dotsContainer = document.querySelector('.facility-slider__dots');
    const slides = document.querySelectorAll('.facility-slide');

    if (!sliderContainer || slides.length === 0) return;

    sliderState.totalSlides = slides.length;
    updateSliderDots(dotsContainer);

    // ボタンイベント
    if (prevBtn) {
        prevBtn.addEventListener('click', () => slideSlider(-1));
    }
    if (nextBtn) {
        nextBtn.addEventListener('click', () => slideSlider(1));
    }

    // ドットをクリックして移動
    if (dotsContainer) {
        dotsContainer.addEventListener('click', (e) => {
            if (e.target.classList.contains('facility-slider__dot')) {
                const index = Array.from(dotsContainer.children).indexOf(e.target);
                sliderState.currentIndex = index;
                updateSliderPosition();
                updateSliderDots(dotsContainer);
            }
        });
    }

    // タッチスワイプ対応
    let touchStartX = 0;
    let touchEndX = 0;

    sliderContainer.addEventListener('touchstart', (e) => {
        touchStartX = e.changedTouches[0].screenX;
    });

    sliderContainer.addEventListener('touchend', (e) => {
        touchEndX = e.changedTouches[0].screenX;
        handleSwipe();
    });

    function handleSwipe() {
        const diff = touchStartX - touchEndX;
        if (Math.abs(diff) > 50) {
            if (diff > 0) {
                slideSlider(1); // 左にスワイプ -> 次へ
            } else {
                slideSlider(-1); // 右にスワイプ -> 前へ
            }
        }
    }

    // 自動再生設定（必要に応じて有効化）
    if (CONFIG.SLIDER_AUTO_PLAY) {
        startAutoPlay();
    }
}

function slideSlider(direction) {
    sliderState.currentIndex += direction;
    
    // ループ処理
    if (sliderState.currentIndex < 0) {
        sliderState.currentIndex = sliderState.totalSlides - 1;
    } else if (sliderState.currentIndex >= sliderState.totalSlides) {
        sliderState.currentIndex = 0;
    }

    updateSliderPosition();
    updateSliderDots(document.querySelector('.facility-slider__dots'));

    // 自動再生中は一旦停止
    if (CONFIG.SLIDER_AUTO_PLAY) {
        clearInterval(sliderState.autoPlayInterval);
        startAutoPlay();
    }
}

function updateSliderPosition() {
    const sliderContainer = document.querySelector('.facility-slider__container');
    const slideWidth = sliderContainer.querySelector('.facility-slide').offsetWidth;
    const gap = parseInt(
        window.getComputedStyle(sliderContainer).gap || 0
    );
    const scrollLeft = sliderState.currentIndex * (slideWidth + gap);

    sliderContainer.scrollTo({
        left: scrollLeft,
        behavior: 'smooth',
    });
}

function updateSliderDots(dotsContainer) {
    if (!dotsContainer) return;

    // ドットがなければ作成
    if (dotsContainer.children.length === 0) {
        for (let i = 0; i < sliderState.totalSlides; i++) {
            const dot = document.createElement('div');
            dot.className = 'facility-slider__dot';
            if (i === 0) dot.classList.add('active');
            dotsContainer.appendChild(dot);
        }
    }

    // アクティブドットを更新
    const dots = dotsContainer.querySelectorAll('.facility-slider__dot');
    dots.forEach((dot, index) => {
        dot.classList.toggle('active', index === sliderState.currentIndex);
    });
}

function startAutoPlay() {
    sliderState.autoPlayInterval = setInterval(() => {
        slideSlider(1);
    }, CONFIG.SLIDER_INTERVAL);
}

/* ============================================
   FAQ アコーディオン
   ============================================ */

function initializeFAQ() {
    const faqItems = document.querySelectorAll('.faq-item');

    faqItems.forEach((item) => {
        const header = item.querySelector('.faq-item__header');

        if (header) {
            header.addEventListener('click', () => {
                // 他のFAQを閉じる（オプション：複数開放可にする場合は削除）
                faqItems.forEach((otherItem) => {
                    if (otherItem !== item) {
                        otherItem.removeAttribute('open');
                    }
                });

                // 現在のアイテムをトグル
                if (item.hasAttribute('open')) {
                    item.removeAttribute('open');
                    header.setAttribute('aria-expanded', 'false');
                } else {
                    item.setAttribute('open', '');
                    header.setAttribute('aria-expanded', 'true');
                }
            });
        }
    });
}

/* ============================================
   モーダル
   ============================================ */

function openModal(type) {
    const modal = document.getElementById('contactModal');
    const title = document.getElementById('modalTitle');

    if (type === 'visit') {
        title.textContent = 'センター見学を申し込む';
    } else if (type === 'consult') {
        title.textContent = '無料で物流相談する';
    } else {
        title.textContent = 'お問い合わせ';
    }

    modal.classList.add('active');
    document.body.style.overflow = 'hidden'; // スクロール無効化
}

function closeModal() {
    const modal = document.getElementById('contactModal');
    modal.classList.remove('active');
    document.body.style.overflow = ''; // スクロール復元
}

// モーダルの外をクリックで閉じる
document.addEventListener('click', (e) => {
    const modal = document.getElementById('contactModal');
    if (e.target === modal.querySelector('.modal__overlay')) {
        closeModal();
    }
});

// ESCキーでモーダルを閉じる
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        closeModal();
    }
});

/* ============================================
   フォーム送信
   ============================================ */

function handleSubmit(event) {
    event.preventDefault();

    const form = event.target;
    const formData = new FormData(form);

    // バリデーション
    if (!validateForm(formData)) {
        alert('必須項目を入力してください。');
        return;
    }

    // フォームデータをログ出力（実装例）
    console.log('フォーム送信:', Object.fromEntries(formData));

    // 実際の送信処理（エンドポイントを指定）
    // submitFormToServer(formData);

    // 成功メッセージ
    showSuccessMessage('お問い合わせありがとうございます。\n確認メールをお送りします。');

    // フォームをリセット
    form.reset();

    // モーダルを閉じる
    setTimeout(() => {
        closeModal();
    }, 1500);
}

function validateForm(formData) {
    const name = formData.get('name');
    const company = formData.get('company');
    const email = formData.get('email');
    const inquiry = formData.get('inquiry');
    const privacy = document.getElementById('privacy').checked;

    // メールバリデーション
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!name || !company || !email || !inquiry || !privacy) {
        return false;
    }

    if (!emailRegex.test(email)) {
        alert('有効なメールアドレスを入力してください。');
        return false;
    }

    return true;
}

function showSuccessMessage(message) {
    const modal = document.querySelector('.modal__content');
    const form = document.querySelector('.contact-form');

    if (form) {
        form.style.display = 'none';
    }

    const successDiv = document.createElement('div');
    successDiv.className = 'success-message';
    successDiv.innerHTML = `
        <div style="text-align: center; padding: 40px 20px;">
            <div style="font-size: 48px; margin-bottom: 16px;">✓</div>
            <h3 style="font-size: 20px; font-weight: bold; margin-bottom: 12px; color: #1D9E75;">
                送信完了
            </h3>
            <p style="color: #666; line-height: 1.6;">
                ${message}
            </p>
        </div>
    `;

    modal.appendChild(successDiv);
}

/* ============================================
   スクロールアニメーション
   ============================================ */

function initializeScrollAnimations() {
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px',
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                // カード要素
                if (entry.target.classList.contains('challenge-card') ||
                    entry.target.classList.contains('reason-card') ||
                    entry.target.classList.contains('service-card')) {
                    entry.target.style.animation = 'fadeInUp 0.6s ease-in-out forwards';
                }

                // 段階的なアニメーション用
                if (entry.target.parentElement.classList.contains('challenges__grid') ||
                    entry.target.parentElement.classList.contains('reasons__grid')) {
                    animateCardSequentially(entry.target.parentElement);
                }

                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    // カード要素を監視
    const cards = document.querySelectorAll(
        '.challenge-card, .reason-card, .service-card, .stat-card'
    );
    cards.forEach((card) => {
        card.style.opacity = '0';
        observer.observe(card);
    });

    // 段階的アニメーション
    function animateCardSequentially(container) {
        const children = container.querySelectorAll('[class*="-card"]');
        children.forEach((child, index) => {
            setTimeout(() => {
                child.style.opacity = '1';
            }, index * 100);
        });
    }
}

/* ============================================
   ヘッダー制御
   ============================================ */

function initializeHeader() {
    const header = document.querySelector('.header');
    const menuToggle = document.querySelector('.header__menu-toggle');
    const menu = document.querySelector('.header__menu');
    let lastScrollTop = 0;

    // メニュートグル
    if (menuToggle) {
        menuToggle.addEventListener('click', () => {
            if (!menu) return;
            menu.classList.toggle('active');
            menuToggle.setAttribute('aria-expanded', 
                menu.classList.contains('active') ? 'true' : 'false'
            );
        });
    }

    // メニューリンククリック時に閉じる
    if (menu) {
        const links = menu.querySelectorAll('a');
        links.forEach((link) => {
            link.addEventListener('click', () => {
                menu.classList.remove('active');
                if (menuToggle) {
                    menuToggle.setAttribute('aria-expanded', 'false');
                }
            });
        });
    }

    // スクロール時のヘッダー制御
    window.addEventListener('scroll', () => {
        const scrollTop = window.pageYOffset || document.documentElement.scrollTop;

        if (scrollTop > 100) {
            header.style.boxShadow = 'var(--shadow-lg)';
        } else {
            header.style.boxShadow = 'var(--shadow-md)';
        }

        lastScrollTop = scrollTop;
    });
}

/* ============================================
   ユーティリティ関数
   ============================================ */

/**
 * ブレークポイント判定
 */
function isDeviceSize(breakpoint) {
    const sizes = {
        sm: 640,
        md: 768,
        lg: 1024,
        xl: 1280,
    };
    return window.innerWidth <= sizes[breakpoint];
}

/**
 * 要素の表示状態確認
 */
function isElementInViewport(element) {
    const rect = element.getBoundingClientRect();
    return (
        rect.top >= 0 &&
        rect.left >= 0 &&
        rect.bottom <= (window.innerHeight || document.documentElement.clientHeight) &&
        rect.right <= (window.innerWidth || document.documentElement.clientWidth)
    );
}

/**
 * クエリパラメータ取得
 */
function getQueryParam(paramName) {
    const urlParams = new URLSearchParams(window.location.search);
    return urlParams.get(paramName);
}

/* ============================================
   デバッグ（開発用）
   ============================================ */

if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
    console.log('🛠️ デバッグモード: ON');
    window.DEBUG = {
        isDeviceSize,
        isElementInViewport,
        getQueryParam,
        sliderState,
    };
}
