/* =============================================
   TROLL-É-MON — The Chaos Engine v2
   ============================================= */

document.addEventListener('DOMContentLoaded', () => {
    const state = {
        chaosTriggered: false,
        dodgeAttempts: 0,
        captchaAttempts: 0,
        usernameKeyCount: 0,
        buttonCaught: false,
        passwordAccepted: false,
        captchaPassed: false,
        loginAllowed: false,
        dodgeTimerStarted: false,
    };

    // Pile physics tracking — columns for stacking letters
    const PILE_COLS = 16;
    const pileHeights = new Array(PILE_COLS).fill(0);

    const $ = (s) => document.querySelector(s);
    const $$ = (s) => document.querySelectorAll(s);

    const landing = $('#landing');
    const heroTitle = $('#hero-title');
    const heroLabel = $('#hero-label');
    const heroSubtitle = $('#hero-subtitle');
    const enterBtn = $('#enter-btn');
    const heroGlow = $('#hero-glow');
    const noiseOverlay = $('#noise-overlay');
    const scanlines = $('#scanlines');
    const socialProof = $('#social-proof');
    const flashOverlay = $('#flash-overlay');
    const loginSection = $('#login-section');
    const loginCard = $('#login-card');
    const loginTitle = $('#login-title');
    const loginBtn = $('#login-btn');
    const loginBtnContainer = $('#login-btn-container');
    const usernameInput = $('#username-input');
    const passwordInput = $('#password-input');
    const userMsg = $('#username-msg');
    const passMsg = $('#password-msg');
    const dodgeMsg = $('#dodge-msg');
    const gaslightMsg = $('#gaslight-msg .gaslight-text');
    const captchaGrid = $('#captcha-grid');
    const captchaVerify = $('#captcha-verify');
    const captchaMsg = $('#captcha-msg');
    const captchaSection = $('#captcha-section');
    const attemptCount = $('#attempt-count');
    const letterPile = $('#letter-pile');

    // ============================================
    // PHASE 0: Premium Landing Page + BOOT GLITCH
    // ============================================

    let bootComplete = false;

    gsap.fromTo(heroLabel, { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.8, delay: 0.3, clearProps: 'transform' });
    gsap.fromTo(heroTitle, { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 1, delay: 0.5, clearProps: 'transform' });
    gsap.fromTo(heroSubtitle, { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.8, delay: 0.8, clearProps: 'transform' });
    gsap.fromTo(enterBtn, { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.8, delay: 1.1, clearProps: 'transform' });
    gsap.fromTo(socialProof, { opacity: 0 }, { opacity: 0.4, duration: 1, delay: 1.5 });

    setTimeout(() => heroTitle.classList.add('idle-twitch'), 3000);

    // --- GLITCH BOOT SEQUENCE (starts 2-5s in) ---
    const bootDelay = 2000 + Math.random() * 3000;
    setTimeout(() => runBootGlitch(), bootDelay);

    function runBootGlitch() {
        const overlay = document.createElement('div');
        overlay.id = 'boot-overlay';
        overlay.style.cssText = 'position:fixed;inset:0;z-index:9999;pointer-events:all;';
        document.body.appendChild(overlay);

        // Phase 1: CRASH (black screen, white text flicker)
        phaseCrash(overlay, () => {
            // Phase 2: GREEN LINES (scan lines like a broken CRT)
            phaseGreenLines(overlay, () => {
                // Phase 3: CODE ERROR (fake error dialog)
                phaseCodeError(overlay, () => {
                    // Recovery — remove overlay, enter stable state
                    gsap.to(overlay, { opacity: 0, duration: 0.5, onComplete: () => {
                        overlay.remove();
                        bootComplete = true;
                        showToast("System recovered. Probably. Don't get comfortable. 🔧");
                    }});
                });
            });
        });
    }

    function phaseCrash(parent, next) {
        parent.style.background = '#000';
        parent.innerHTML = '';
        const txt = document.createElement('div');
        txt.style.cssText = 'color:#fff;font-family:monospace;font-size:14px;padding:40px;white-space:pre-wrap;';
        txt.textContent = '';
        parent.appendChild(txt);

        const crashLines = [
            'TROLL-É-MON OS v6.6.6',
            'Booting chaos kernel...',
            'Loading trainer database... OK',
            'Checking sanity levels... FAILED',
            'ERROR: User detected. Initiating countermeasures...',
            '',
            '*** SYSTEM CRASH ***',
            'FATAL: ego.dll not found',
            'FATAL: patience.sys has been corrupted',
            'Dumping memory... 0x00DEAD 0xCAFEBABE 0xBAADF00D',
        ];
        let i = 0;
        const typeIv = setInterval(() => {
            if (i < crashLines.length) {
                txt.textContent += crashLines[i] + '\n';
                if (crashLines[i].includes('FATAL')) {
                    parent.style.background = '#200000';
                    setTimeout(() => parent.style.background = '#000', 100);
                }
                i++;
            } else {
                clearInterval(typeIv);
                // Flash to white then black
                parent.style.background = '#fff';
                setTimeout(() => { parent.style.background = '#000'; parent.innerHTML = ''; next(); }, 150);
            }
        }, 180);
    }

    function phaseGreenLines(parent, next) {
        parent.style.background = '#000';
        parent.innerHTML = '';
        // Green horizontal scan lines
        for (let i = 0; i < 30; i++) {
            const line = document.createElement('div');
            const h = 1 + Math.random() * 3;
            const top = Math.random() * 100;
            line.style.cssText = `position:absolute;left:0;right:0;top:${top}%;height:${h}px;background:#39FF14;opacity:${0.3+Math.random()*0.7};animation:glitchScanMove ${0.1+Math.random()*0.3}s steps(2) infinite;`;
            parent.appendChild(line);
        }
        // Garbled text
        const garble = document.createElement('div');
        garble.style.cssText = 'position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);color:#39FF14;font-family:monospace;font-size:20px;font-weight:bold;text-align:center;text-shadow:0 0 10px #39FF14;';
        garble.textContent = '▓▓▓ SIGNAL LOST ▓▓▓';
        parent.appendChild(garble);

        // Random static noise flicker
        let flicks = 0;
        const flickIv = setInterval(() => {
            garble.textContent = Math.random() > 0.5 ? '▓▓▓ SIGNAL LOST ▓▓▓' : '░░░ RECONNECTING ░░░';
            parent.style.opacity = 0.7 + Math.random() * 0.3;
            flicks++;
            if (flicks > 12) {
                clearInterval(flickIv);
                parent.innerHTML = '';
                parent.style.opacity = '1';
                next();
            }
        }, 130);
    }

    function phaseCodeError(parent, next) {
        parent.style.background = 'rgba(0,0,0,0.92)';
        parent.innerHTML = '';

        // Fake error dialog
        const dialog = document.createElement('div');
        dialog.style.cssText = 'position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);background:#1a1a1a;border:2px solid #FF003F;border-radius:12px;padding:24px 32px;max-width:420px;width:90%;font-family:monospace;box-shadow:0 0 40px rgba(255,0,63,0.3);';
        dialog.innerHTML = `
            <div style="display:flex;align-items:center;gap:8px;margin-bottom:12px;">
                <span style="font-size:20px;">⚠️</span>
                <span style="color:#FF003F;font-weight:bold;font-size:14px;">TROLL-É-MON RUNTIME ERROR</span>
            </div>
            <div style="color:#ccc;font-size:11px;line-height:1.6;margin-bottom:16px;">
                <p>Uncaught TrollException at line 420:</p>
                <p style="color:#FF003F;margin:6px 0;padding:8px;background:rgba(255,0,63,0.1);border-radius:4px;">
                    TypeError: Cannot read property 'skill' of user<br>
                    &nbsp;&nbsp;at ChaosEngine.checkAbility (troll.js:69)<br>
                    &nbsp;&nbsp;at UserHope.destroy (lol.js:404)<br>
                    &nbsp;&nbsp;at Object.&lt;anonymous&gt; (your_life.js:0)
                </p>
                <p style="color:#666;">This error was caused by your existence.</p>
            </div>
            <div style="display:flex;gap:8px;justify-content:flex-end;">
                <button id="err-ignore" style="padding:6px 16px;background:#333;color:#aaa;border:1px solid #555;border-radius:6px;font-size:11px;cursor:pointer;font-family:monospace;">Ignore (recommended)</button>
                <button id="err-cry" style="padding:6px 16px;background:#FF003F;color:#fff;border:none;border-radius:6px;font-size:11px;cursor:pointer;font-family:monospace;">Cry About It</button>
            </div>
        `;
        parent.appendChild(dialog);

        // Both buttons do the same thing - proceed
        const proceed = () => { parent.innerHTML = ''; next(); };
        document.getElementById('err-ignore')?.addEventListener('click', proceed);
        document.getElementById('err-cry')?.addEventListener('click', () => {
            dialog.querySelector('div:last-child').innerHTML = '<p style="color:#39FF14;font-size:11px;text-align:right;">Crying detected. Proceeding anyway. 😂</p>';
            setTimeout(proceed, 1200);
        });

        // Auto-proceed after 6s if no click
        setTimeout(proceed, 6000);
    }

    // Nav trolls
    const navTrolls = {
        'nav-about': "About what? Your insecurities? 🤔",
        'nav-team': "There is no team. Only chaos. 🌀",
        'nav-docs': "The docs were the friends we made along the way. 📄",
        'nav-github': "Our GitHub was deleted for 'crimes against UX'. 💀",
    };
    Object.entries(navTrolls).forEach(([id, msg]) => {
        const el = $(`#${id}`);
        if (el) el.addEventListener('click', (e) => { e.preventDefault(); showToast(msg); });
    });

    // ============================================
    // PHASE 1: THE REVEAL + BUTTON TROLL
    // ============================================

    let enterDodges = 0;
    const btnTexts = ["Nope 😂", "Try again!", "Too slow!", "Almost! ...not", "LOL", "Catch me!", "🏃💨"];
    const enterBtnText = $('#enter-btn-text');

    // Button dodge on hover — only after boot is done
    enterBtn.addEventListener('mouseenter', (e) => {
        if (state.chaosTriggered || !bootComplete) return;

        heroTitle.classList.add('glitch-text');
        heroTitle.classList.remove('idle-twitch');
        landing.classList.add('bg-glitch-active');
        heroGlow.classList.add('glow-active');
        noiseOverlay.style.opacity = '0.3';
        scanlines.style.opacity = '0.1';

        // Dodge first 5 times
        if (enterDodges < 5) {
            enterDodges++;
            enterBtnText.textContent = btnTexts[Math.floor(Math.random() * btnTexts.length)];
            const vw = window.innerWidth, vh = window.innerHeight;
            const nx = Math.random() * (vw - 250) + 50;
            const ny = Math.random() * (vh - 200) + 100;
            enterBtn.style.position = 'fixed';
            enterBtn.style.left = nx + 'px';
            enterBtn.style.top = ny + 'px';
            enterBtn.style.zIndex = '99';

            if (enterDodges === 3) showToast("You really thought it'd be that easy? 🤡");
            if (enterDodges === 5) {
                enterBtnText.textContent = "Fine. Click me. 😒";
                showToast("Ugh, you're persistent. I'll stay still... this time.");
                enterBtn.style.position = '';
                enterBtn.style.left = '';
                enterBtn.style.top = '';
                enterBtn.style.zIndex = '';
            }
            return;
        }
    });

    enterBtn.addEventListener('mouseleave', () => {
        if (state.chaosTriggered) return;
        heroTitle.classList.remove('glitch-text');
        heroTitle.classList.add('idle-twitch');
        landing.classList.remove('bg-glitch-active');
        heroGlow.classList.remove('glow-active');
        noiseOverlay.style.opacity = '0';
        scanlines.style.opacity = '0';
    });

    enterBtn.addEventListener('click', () => {
        if (state.chaosTriggered || !bootComplete) return;
        if (enterDodges < 5) return;
        state.chaosTriggered = true;
        triggerChaosReveal();
    });

    // ============================================
    // FUNNY HOME PAGE STUFF
    // ============================================

    // Fake live counter
    setTimeout(() => {
        const counter = document.createElement('div');
        counter.style.cssText = 'position:fixed;bottom:20px;left:20px;z-index:20;font-size:10px;color:rgba(57,255,20,0.3);font-family:monospace;';
        let cryCount = 1247;
        counter.innerHTML = `🔴 LIVE: <span id="cry-count">${cryCount}</span> trainers are currently crying`;
        landing.appendChild(counter);
        setInterval(() => {
            cryCount += Math.floor(Math.random() * 3);
            const el = document.getElementById('cry-count');
            if (el) el.textContent = cryCount;
        }, 4000);
    }, 2000);

    // Random floating emojis
    setTimeout(() => {
        const emojis = ['💀', '🤡', '👀', '🔥', '💩', '😈', '👾', '⚡'];
        setInterval(() => {
            if (state.chaosTriggered) return;
            const e = document.createElement('div');
            e.textContent = emojis[Math.floor(Math.random() * emojis.length)];
            e.style.cssText = `position:fixed;bottom:-30px;left:${Math.random()*90+5}%;font-size:${16+Math.random()*16}px;z-index:5;pointer-events:none;opacity:0.15;`;
            landing.appendChild(e);
            gsap.to(e, { y: -(window.innerHeight + 60), duration: 8 + Math.random() * 6, ease: 'none',
                onComplete: () => e.remove() });
        }, 3000);
    }, 5000);

    // Fake notification after 8 seconds
    setTimeout(() => {
        if (state.chaosTriggered) return;
        showToast("📱 Your ex just caught a Pikachu. You should try harder.");
    }, 8000);

    // Another troll notification at 15 seconds
    setTimeout(() => {
        if (state.chaosTriggered) return;
        showToast("⚠️ Warning: 99% of users never make it past the login screen.");
    }, 15000);

    function triggerChaosReveal() {
        scatterTitle();
        gsap.to([heroLabel, heroSubtitle, enterBtn, socialProof, $('#navbar')], {
            opacity: 0, y: -30, duration: 0.4, stagger: 0.05,
        });
        setTimeout(() => { landing.style.transition = 'none'; landing.classList.add('screen-flash'); }, 400);
        setTimeout(() => { flashOverlay.classList.add('flash-active'); }, 500);
        setTimeout(() => { flashOverlay.classList.remove('flash-active'); flashOverlay.style.opacity = '0'; }, 650);
        setTimeout(() => { landing.style.opacity = '0'; landing.style.pointerEvents = 'none'; showLoginSection(); }, 900);
    }

    function scatterTitle() {
        const text = heroTitle.textContent;
        heroTitle.innerHTML = '';
        heroTitle.classList.remove('glitch-text', 'idle-twitch');
        const chars = [];
        for (const char of text) {
            const span = document.createElement('span');
            span.className = 'scatter-char';
            span.innerHTML = (char === '\n') ? '<br>' : (char === ' ') ? '&nbsp;' : char;
            heroTitle.appendChild(span);
            chars.push(span);
        }
        chars.forEach((c, i) => {
            gsap.to(c, {
                x: gsap.utils.random(-800, 800), y: gsap.utils.random(-600, 600),
                rotation: gsap.utils.random(-720, 720), scale: gsap.utils.random(0, 3),
                opacity: 0, duration: gsap.utils.random(0.3, 0.8), delay: i * 0.02, ease: 'power4.out',
            });
        });
    }

    // ============================================
    // PHASE 2: LOGIN TROLL
    // ============================================

    function showLoginSection() {
        document.body.classList.add('chaos-noise');
        loginSection.style.opacity = '1';
        loginSection.style.pointerEvents = 'all';
        setTimeout(() => {
            typeText(loginTitle, 'Welcome, Trainer.', 60, () => {
                setTimeout(() => gaslightMessage("We already know who you are. But go ahead.", 2000), 500);
            });
            loginCard.classList.add('card-visible');
        }, 300);
        buildCaptcha();
    }

    function typeText(el, text, speed, cb) {
        let i = 0; el.textContent = '';
        const iv = setInterval(() => {
            el.textContent += text[i]; i++;
            if (i >= text.length) { clearInterval(iv); if (cb) cb(); }
        }, speed);
    }

    function gaslightMessage(text, duration = 3000) {
        gaslightMsg.classList.remove('typing');
        gaslightMsg.textContent = '';
        setTimeout(() => {
            gaslightMsg.classList.add('typing');
            let i = 0;
            const iv = setInterval(() => {
                gaslightMsg.textContent += text[i]; i++;
                if (i >= text.length) {
                    clearInterval(iv);
                    setTimeout(() => gaslightMsg.classList.remove('typing'), 500);
                    if (duration > 0) {
                        setTimeout(() => {
                            gsap.to(gaslightMsg, { opacity: 0, duration: 0.3, onComplete: () => {
                                gaslightMsg.textContent = ''; gsap.set(gaslightMsg, { opacity: 1 });
                            }});
                        }, duration);
                    }
                }
            }, 30);
        }, 100);
    }

    // ---- USERNAME: Letters fall out and PILE UP ----
    usernameInput.addEventListener('input', (e) => {
        state.usernameKeyCount++;
        const val = e.target.value;

        // Every character after the 2nd falls out
        if (state.usernameKeyCount >= 2 && val.length > 0) {
            const ch = val[val.length - 1];
            if (ch) dropLetterToPile(ch);
        }

        if (state.usernameKeyCount === 3) {
            userMsg.textContent = "Hmm, your keyboard seems broken.";
            userMsg.style.color = '#ff003c';
            usernameInput.parentElement.classList.add('input-cracked');
        }
        if (state.usernameKeyCount === 6) {
            userMsg.textContent = "How unfortunate. We'll just pick a name for you.";
        }

        // Start eating characters
        if (state.usernameKeyCount >= 5) {
            setTimeout(() => {
                if (usernameInput.value.length > 1) {
                    const pos = Math.floor(Math.random() * usernameInput.value.length);
                    const stolen = usernameInput.value[pos];
                    usernameInput.value = usernameInput.value.slice(0, pos) + usernameInput.value.slice(pos + 1);
                    dropLetterToPile(stolen);
                }
            }, 100);
        }
        if (state.usernameKeyCount === 10) {
            userMsg.textContent = "Your name has been stolen. Thank you. 🎉";
            usernameInput.classList.add('input-shake');
            setTimeout(() => usernameInput.classList.remove('input-shake'), 400);
        }
    });

    function dropLetterToPile(char) {
        const pile = letterPile;
        if (!pile) return;
        const pileW = pile.offsetWidth || 350;
        const col = Math.floor(Math.random() * PILE_COLS);
        const xPos = (col / PILE_COLS) * pileW + Math.random() * 10;
        const landY = pileHeights[col];

        const letter = document.createElement('span');
        letter.className = 'pile-letter';
        letter.textContent = char;
        letter.style.position = 'absolute';
        letter.style.left = `${xPos}px`;
        letter.style.bottom = `${landY}px`;
        letter.style.fontSize = '14px';
        letter.style.fontWeight = '700';
        letter.style.fontFamily = "'Inter', monospace";
        letter.style.color = `hsl(${Math.random() * 360}, 80%, 70%)`;
        letter.style.textShadow = '0 0 6px rgba(180,0,255,0.4)';
        letter.style.opacity = '0';

        pile.appendChild(letter);
        pileHeights[col] += 16;

        // Get input position relative to pile
        const inputRect = usernameInput.getBoundingClientRect();
        const pileRect = pile.getBoundingClientRect();
        const startY = inputRect.top - pileRect.bottom + 20;

        gsap.fromTo(letter,
            { opacity: 1, y: startY, rotation: 0, scale: 1.2 },
            { y: 0, rotation: gsap.utils.random(-25, 25), scale: 1, duration: 0.7, ease: 'bounce.out', opacity: 1 }
        );
    }

    // ---- PASSWORD: Reject strong, accept weak ----
    const weakPasswords = ['password', 'password123', '12345', '1234', 'guest', 'admin', 'qwerty', 'abc123', '123456'];
    let pwDebounce;

    passwordInput.addEventListener('input', () => {
        clearTimeout(pwDebounce);
        pwDebounce = setTimeout(() => {
            const p = passwordInput.value;
            if (!p) { passMsg.textContent = ''; return; }

            if (weakPasswords.includes(p.toLowerCase())) {
                passMsg.textContent = "...You actually typed that. Welcome aboard, you degenerate. ✅";
                passMsg.style.color = '#22c55e';
                state.passwordAccepted = true;
                gaslightMessage("We're genuinely disappointed in you. Proceeding...");
                checkLoginReady();
                return;
            }

            state.passwordAccepted = false;
            const hasUpper = /[A-Z]/.test(p);
            const hasLower = /[a-z]/.test(p);
            const hasNum = /\d/.test(p);
            const hasSpecial = /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(p);

            if (hasSpecial || (hasUpper && hasLower && hasNum) || p.length > 8) {
                passMsg.textContent = "ERROR: Password too secure. Our hackers are lazy. Please use a weaker password (e.g., password, 12345, or guest).";
                passMsg.style.color = '#ff003c';
                passwordInput.classList.add('input-shake');
                setTimeout(() => passwordInput.classList.remove('input-shake'), 400);
            } else {
                passMsg.textContent = "Getting warmer... but still too responsible. Think dumber. 🤡";
                passMsg.style.color = '#ff003c';
            }
        }, 400);
    });

    // ---- LOGIN BUTTON: The Dodger (10-second timer) ----
    let dodgeTimer = null;

    function startDodgeTimer() {
        if (state.dodgeTimerStarted) return;
        state.dodgeTimerStarted = true;

        dodgeTimer = setTimeout(() => {
            state.buttonCaught = true;
            loginBtn.classList.add('caught');
            dodgeMsg.innerHTML = "<em>\"Are you tired buddy? Lol, it's just the start. Fine, I'll stay still.\"</em> 😏";
            loginBtn.style.left = '0px';
            loginBtn.style.top = '0px';
            loginBtn.style.position = 'relative';
            loginBtn.style.width = '100%';
            loginBtn.addEventListener('click', handleLogin);
            checkLoginReady();
        }, 10000);
    }

    // Track mouse near button
    document.addEventListener('mousemove', (e) => {
        if (state.buttonCaught) return;
        if (loginSection.style.opacity !== '1') return;

        const btnRect = loginBtn.getBoundingClientRect();
        if (btnRect.width === 0) return;
        const cx = btnRect.left + btnRect.width / 2;
        const cy = btnRect.top + btnRect.height / 2;
        const dist = Math.sqrt((e.clientX - cx) ** 2 + (e.clientY - cy) ** 2);

        if (dist < 100) {
            state.dodgeAttempts++;
            startDodgeTimer();
            dodgeButton(e);
        }
    });

    loginBtnContainer.addEventListener('touchstart', (e) => {
        if (state.buttonCaught) return;
        e.preventDefault();
        state.dodgeAttempts++;
        startDodgeTimer();
        dodgeButton();
    }, { passive: false });

    function dodgeButton(mouseEvent) {
        const container = loginBtnContainer.getBoundingClientRect();
        const cardRect = loginCard.getBoundingClientRect();
        const maxX = container.width - loginBtn.offsetWidth;

        // Jump to random position within card bounds
        let newX = Math.random() * maxX;
        let newY = gsap.utils.random(-40, 40);

        // Avoid jumping toward the mouse
        if (mouseEvent) {
            const mouseRelX = mouseEvent.clientX - container.left;
            if (Math.abs(newX - mouseRelX) < 80) {
                newX = mouseRelX > container.width / 2 ? Math.random() * maxX * 0.3 : maxX * 0.7 + Math.random() * maxX * 0.3;
            }
        }

        loginBtn.style.left = `${Math.max(0, Math.min(newX, maxX))}px`;
        loginBtn.style.top = `${newY}px`;
    }

    function handleLogin() {
        if (!state.passwordAccepted) {
            gaslightMessage("The password is literally 'password'. We TOLD you. 🤦");
            passwordInput.classList.add('input-shake');
            setTimeout(() => passwordInput.classList.remove('input-shake'), 400);
            return;
        }
        if (!state.captchaPassed) {
            gaslightMessage("Complete the CAPTCHA first, genius. 🧠");
            captchaSection.scrollIntoView({ behavior: 'smooth' });
            return;
        }
        // All checks passed — redirect to the real game
        gaslightMessage("Credentials accepted. Teleporting you... 🌀");
        gsap.to(loginSection, { opacity: 0, duration: 1.2, onComplete: () => {
            window.location.href = 'https://trollmon-ruby-sapphire.vercel.app/';
        }});
    }

    function checkLoginReady() {}

    // ============================================
    // PHASE 3: IMPOSSIBLE CAPTCHA
    // ============================================

    // 8 Pokémon + 1 obscure Digimon
    const creatures = [
        { name: 'Pikachu', emoji: '⚡', isDigi: false },
        { name: 'Bulbasaur', emoji: '🌿', isDigi: false },
        { name: 'Charmander', emoji: '🔥', isDigi: false },
        { name: 'Squirtle', emoji: '💧', isDigi: false },
        { name: 'Koromon', emoji: '👾', isDigi: true },   // THE obscure Digimon
        { name: 'Eevee', emoji: '🦊', isDigi: false },
        { name: 'Jigglypuff', emoji: '🎵', isDigi: false },
        { name: 'Psyduck', emoji: '🦆', isDigi: false },
        { name: 'Snorlax', emoji: '😴', isDigi: false },
    ];

    let selectedCreatures = new Set();

    function buildCaptcha() {
        captchaGrid.innerHTML = '';
        creatures.forEach((c, i) => {
            const card = document.createElement('div');
            card.className = 'captcha-card';
            card.dataset.index = i;
            card.innerHTML = `<span class="emoji">${c.emoji}</span><span class="name">${c.name}</span>`;
            card.addEventListener('click', () => toggleCaptcha(card, i));
            captchaGrid.appendChild(card);
        });
    }

    function toggleCaptcha(card, idx) {
        if (selectedCreatures.has(idx)) {
            selectedCreatures.delete(idx);
            card.classList.remove('selected');
        } else {
            selectedCreatures.add(idx);
            card.classList.add('selected');
        }
    }

    captchaVerify.addEventListener('click', () => {
        state.captchaAttempts++;

        // ALWAYS fail first 2 attempts — no matter what
        if (state.captchaAttempts <= 2) {
            captchaMsg.textContent = "Incorrect. A true master would know. 🙄";
            captchaMsg.style.color = '#ff003c';
            gsap.to(captchaGrid, { x: gsap.utils.random(-5, 5), duration: 0.08, repeat: 6, yoyo: true,
                onComplete: () => gsap.set(captchaGrid, { x: 0 }) });

            // Gaslight: randomly toggle a selection
            if (state.captchaAttempts === 2) {
                const cards = $$('.captcha-card');
                const ri = Math.floor(Math.random() * cards.length);
                toggleCaptcha(cards[ri], ri);
            }
            return;
        }

        // 3rd attempt: give up and let them through
        captchaMsg.textContent = "";
        state.captchaPassed = true;

        // Fade out captcha, show dismissive message
        gsap.to(captchaGrid, { opacity: 0, height: 0, duration: 0.5, ease: 'power2.inOut' });
        gsap.to(captchaVerify, { opacity: 0, height: 0, duration: 0.4 });

        setTimeout(() => {
            const bored = document.createElement('p');
            bored.className = 'text-sm text-gray-400 text-center py-4 italic';
            bored.textContent = "Whatever, I'm bored. Just go in. 🥱";
            captchaSection.appendChild(bored);
            gsap.fromTo(bored, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.5 });
        }, 500);

        gaslightMessage("Humanity... questionable. But we'll allow it. 🤖");
        checkLoginReady();
    });


    // (Phase 4 is now handled by game.js — overworld + encounters)


    // ============================================
    // UTILITIES
    // ============================================

    function showToast(msg) {
        const existing = document.querySelector('.toast-notification');
        if (existing) existing.remove();
        const toast = document.createElement('div');
        toast.className = 'toast-notification';
        toast.style.cssText = `position:fixed;top:24px;left:50%;transform:translateX(-50%) translateY(-20px);background:rgba(10,10,10,0.95);color:#fff;padding:12px 24px;border-radius:12px;font-size:13px;font-weight:500;z-index:9999;backdrop-filter:blur(20px);border:1px solid rgba(255,255,255,0.08);box-shadow:0 20px 40px rgba(0,0,0,0.3);opacity:0;transition:all 0.4s cubic-bezier(0.16,1,0.3,1);max-width:90vw;text-align:center;`;
        toast.textContent = msg;
        document.body.appendChild(toast);
        requestAnimationFrame(() => { toast.style.opacity = '1'; toast.style.transform = 'translateX(-50%) translateY(0)'; });
        setTimeout(() => { toast.style.opacity = '0'; toast.style.transform = 'translateX(-50%) translateY(-20px)'; setTimeout(() => toast.remove(), 400); }, 3000);
    }

    // Konami code easter egg
    let kc = [];
    const ks = ['ArrowUp','ArrowUp','ArrowDown','ArrowDown','ArrowLeft','ArrowRight','ArrowLeft','ArrowRight','b','a'];
    document.addEventListener('keydown', (e) => {
        kc.push(e.key); if (kc.length > ks.length) kc.shift();
        if (JSON.stringify(kc) === JSON.stringify(ks)) { showToast("🎮 Konami Code! ...Nothing happens. What did you expect? 🤡"); kc = []; }
    });

    // Console trolling
    console.log('%c🚨 TROLL-É-MON SECURITY ALERT 🚨', 'color:#ff003c;font-size:20px;font-weight:bold;');
    console.log('%cYou thought the answer was in the console? Adorable. 💀', 'color:#b400ff;font-size:14px;');
    console.log('%cHint: The password is definitely not "password". (Or is it?)', 'color:#666;font-size:12px;font-style:italic;');
});
