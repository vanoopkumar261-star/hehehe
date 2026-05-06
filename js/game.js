/* TROLL-É-MON — Game World Engine v2 (Toxic Premium) */
(function () {
    const TILE = 32, COLS = 20, ROWS = 15;
    const G = 0, GRASS = 1, PATH = 2, TREE = 3, WATER = 4;
    const MAP = [
        [3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3],
        [3,0,0,0,0,2,2,0,0,0,0,0,0,2,2,0,0,0,0,3],
        [3,0,1,1,0,2,2,0,1,1,1,1,0,2,2,0,1,1,0,3],
        [3,0,1,1,0,2,2,0,1,1,1,1,0,2,2,0,1,1,0,3],
        [3,0,0,0,0,2,2,0,0,0,0,0,0,2,2,0,0,0,0,3],
        [3,0,0,0,0,2,2,2,2,2,2,2,2,2,2,0,0,0,0,3],
        [3,2,2,2,2,2,2,0,0,0,0,0,0,2,2,2,2,2,2,3],
        [3,0,0,0,0,2,2,0,0,0,0,0,0,2,2,0,0,0,0,3],
        [3,0,0,0,0,2,2,2,2,2,2,2,2,2,2,0,0,0,0,3],
        [3,0,1,1,0,2,2,0,0,0,0,0,0,2,2,0,1,1,0,3],
        [3,0,1,1,0,2,2,0,1,1,1,1,0,2,2,0,1,1,0,3],
        [3,0,1,1,0,2,2,0,1,1,1,1,0,2,2,0,1,1,0,3],
        [3,0,0,0,0,2,2,0,0,0,0,0,0,2,2,0,0,0,0,3],
        [3,0,0,0,0,2,2,0,0,0,0,0,0,2,2,0,0,0,0,3],
        [3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3],
    ];
    const PIKACHU_URL = 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/25.png';
    const POKEBALL_URL = 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/poke-ball.png';

    let player = { x: 9, y: 7 }, canvas, ctx, gameActive = false;
    let keys = {}, encountersDone = 0, grassTimer = 0, grassTimerActive = false, grassIv = null, firstStep = false;
    let frustration = 10;

    // ====== OVERWORLD ======
    window.startOverworld = function () {
        const s = document.getElementById('overworld-section');
        s.style.opacity = '1'; s.style.pointerEvents = 'all';
        canvas = document.getElementById('game-canvas');
        ctx = canvas.getContext('2d');
        gameActive = true; grassTimer = 0;
        render(); requestAnimationFrame(loop);
    };

    function render() {
        for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
            const t = MAP[r][c], x = c * TILE, y = r * TILE;
            // Ground with texture
            ctx.fillStyle = '#6ab04c';
            ctx.fillRect(x, y, TILE, TILE);
            ctx.fillStyle = 'rgba(0,0,0,0.05)';
            if ((c + r) % 2 === 0) ctx.fillRect(x, y, TILE, TILE);

            if (t === GRASS) {
                ctx.fillStyle = '#38761d';
                ctx.fillRect(x, y, TILE, TILE);
                ctx.fillStyle = '#2d6317';
                for (let i = 0; i < 3; i++) {
                    const gx = x + 6 + i * 10, gy = y + 8;
                    ctx.fillRect(gx, gy, 2, 14);
                    ctx.fillRect(gx - 2, gy + 3, 2, 5);
                    ctx.fillRect(gx + 2, gy + 2, 2, 5);
                }
                // Subtle animation
                ctx.fillStyle = `rgba(57,255,20,${0.05 + Math.sin(Date.now()/800 + c*r) * 0.03})`;
                ctx.fillRect(x, y, TILE, TILE);
            }
            if (t === PATH) {
                ctx.fillStyle = '#d2b48c'; ctx.fillRect(x, y, TILE, TILE);
                ctx.fillStyle = 'rgba(0,0,0,0.06)';
                ctx.fillRect(x + 2, y + 2, 4, 4);
                ctx.fillRect(x + 14, y + 18, 3, 3);
                ctx.fillRect(x + 24, y + 8, 3, 3);
            }
            if (t === TREE) {
                ctx.fillStyle = '#1a4a0e'; ctx.fillRect(x, y, TILE, TILE);
                ctx.fillStyle = '#5c3a1e'; ctx.fillRect(x + 12, y + 18, 8, 14);
                ctx.fillStyle = '#0d3307';
                ctx.beginPath(); ctx.arc(x + 16, y + 14, 12, 0, Math.PI * 2); ctx.fill();
                ctx.fillStyle = '#1a5c0f';
                ctx.beginPath(); ctx.arc(x + 16, y + 10, 9, 0, Math.PI * 2); ctx.fill();
            }
            if (t === WATER) {
                ctx.fillStyle = '#4488cc'; ctx.fillRect(x, y, TILE, TILE);
                ctx.fillStyle = 'rgba(255,255,255,0.15)';
                ctx.fillRect(x + 4, y + 14 + Math.sin(Date.now()/500 + c) * 3, 24, 3);
            }
        }
        // Player (trainer sprite)
        const px = player.x * TILE, py = player.y * TILE;
        ctx.fillStyle = 'rgba(0,0,0,0.2)'; ctx.fillRect(px+8,py+26,16,4);
        ctx.fillStyle = '#e74c3c'; ctx.fillRect(px+10,py+12,12,14); // body
        ctx.fillStyle = '#ffd5a3'; ctx.fillRect(px+11,py+4,10,10);  // head
        ctx.fillStyle = '#333'; ctx.fillRect(px+10,py+2,12,5);       // hair
        ctx.fillStyle = '#e74c3c'; ctx.fillRect(px+8,py+1,16,4);     // hat
        ctx.fillStyle = '#fff'; ctx.fillRect(px+14,py+3,4,2);
        ctx.fillStyle = '#333';
        ctx.fillRect(px+13,py+8,2,2); ctx.fillRect(px+17,py+8,2,2);
        ctx.fillStyle = '#2c3e50';
        ctx.fillRect(px+11,py+24,4,6); ctx.fillRect(px+17,py+24,4,6);
    }

    let lastT = 0, moveCD = 0;
    function loop(ts) {
        if (!gameActive) return;
        moveCD -= (ts - lastT); lastT = ts;
        if (moveCD <= 0) {
            let dx = 0, dy = 0;
            if (keys['ArrowUp']||keys['w']||keys['W']) dy=-1;
            else if (keys['ArrowDown']||keys['s']||keys['S']) dy=1;
            else if (keys['ArrowLeft']||keys['a']||keys['A']) dx=-1;
            else if (keys['ArrowRight']||keys['d']||keys['D']) dx=1;
            if (dx||dy) {
                const nx=player.x+dx, ny=player.y+dy;
                if (nx>=0&&nx<COLS&&ny>=0&&ny<ROWS&&MAP[ny][nx]!==TREE&&MAP[ny][nx]!==WATER) {
                    player.x=nx; player.y=ny; moveCD=150; checkTile(MAP[ny][nx]);
                }
            }
        }
        render(); requestAnimationFrame(loop);
    }
    document.addEventListener('keydown', e => { keys[e.key]=true; });
    document.addEventListener('keyup', e => { keys[e.key]=false; });

    function checkTile(t) {
        if (t !== GRASS) { if (grassTimerActive) stopGrass(); return; }
        if (encountersDone === 0 && !firstStep) {
            firstStep = true; gameActive = false;
            setTimeout(() => triggerEnc('pikachu'), 300); return;
        }
        if (encountersDone === 1 && !grassTimerActive) startGrass();
    }

    function startGrass() {
        grassTimerActive = true; grassTimer = 0;
        const o = document.getElementById('search-overlay');
        const te = document.getElementById('search-timer');
        o.classList.remove('hidden');
        grassIv = setInterval(() => {
            grassTimer += Math.random() < 0.3 ? 0.3 : 1;
            te.textContent = Math.floor(grassTimer);
            if (grassTimer >= 5) {
                stopGrass(); gameActive = false;
                setTimeout(() => triggerEnc('diddy'), 300);
            }
        }, 1000);
    }
    function stopGrass() {
        grassTimerActive = false; clearInterval(grassIv);
        document.getElementById('search-overlay').classList.add('hidden');
    }

    // ====== TV STATIC TRANSITION ======
    function triggerEnc(type) {
        const tv = document.getElementById('tv-static');
        const enc = document.getElementById('encounter-section');
        // TV static flash
        tv.style.opacity = '1';
        playFlashSound();
        let flashes = 0;
        const iv = setInterval(() => {
            tv.style.opacity = tv.style.opacity === '1' ? '0.3' : '1';
            flashes++;
            if (flashes >= 10) {
                clearInterval(iv); tv.style.opacity = '0';
                enc.style.opacity = '1'; enc.style.pointerEvents = 'all';
                document.getElementById('overworld-section').style.opacity = '0';
                if (type === 'pikachu') startPikachu(); else startDiddy();
            }
        }, 80);
    }

    // ====== FRUSTRATION TRACKER ======
    function addFrustration(amt) {
        frustration = Math.min(100, frustration + amt);
        document.getElementById('frustration-bar').style.width = frustration + '%';
        document.getElementById('frustration-pct').textContent = frustration + '%';
        const labels = [
            [90, "MAXIMUM RAGE 🤬"], [70, "Punching monitor... 👊"],
            [50, "Visibly shaking 😤"], [30, "Getting annoyed... 😠"],
            [10, "Calm... for now."]
        ];
        for (const [th, txt] of labels) if (frustration >= th) {
            document.getElementById('frustration-label').textContent = txt; break;
        }
    }

    // ====== SLIDER ======
    let sliderVal = 50, sliderDir = 1, sliderAnim = null;
    function startSlider() {
        sliderVal = 0; sliderDir = 1;
        const f = document.getElementById('slider-fill'), m = document.getElementById('slider-marker');
        const pv = document.getElementById('power-value');
        sliderAnim = setInterval(() => {
            sliderVal += sliderDir * 3;
            if (sliderVal >= 100) { sliderVal = 100; sliderDir = -1; }
            if (sliderVal <= 0) { sliderVal = 0; sliderDir = 1; }
            f.style.height = sliderVal + '%'; m.style.bottom = sliderVal + '%';
            if (pv) pv.textContent = Math.floor(sliderVal);
        }, 30);
    }
    function stopSlider() { clearInterval(sliderAnim); }

    // ====== UTILS ======
    function setMsg(t) { document.getElementById('enc-msg').textContent = t; }
    function showSpeech(t) {
        document.getElementById('speech-text').textContent = t;
        document.getElementById('speech-bubble').classList.remove('hidden');
    }
    function hideSpeech() { document.getElementById('speech-bubble').classList.add('hidden'); }

    function resetUI() {
        const s = document.getElementById('pokemon-sprite');
        s.style.transform = ''; s.style.opacity = '1'; s.className = 'transition-all duration-300';
        const hi = document.getElementById('held-item-img');
        hi.src = POKEBALL_URL; hi.className = 'w-16 h-16 drop-shadow-[0_0_15px_rgba(255,0,63,0.4)]';
        document.getElementById('held-item').style.opacity = '1';
        const tb = document.getElementById('thrown-ball');
        tb.style.opacity = '0'; tb.style.transform = '';
        document.getElementById('thrown-ball-img').src = POKEBALL_URL;
        hideSpeech(); setMsg('');
    }

    function exitEnc() {
        const enc = document.getElementById('encounter-section');
        const ow = document.getElementById('overworld-section');
        gsap.to(enc, { opacity: 0, duration: 0.5, onComplete: () => {
            enc.style.pointerEvents = 'none'; resetUI(); stopSlider();
        }});
        setTimeout(() => {
            ow.style.opacity = '1'; gameActive = true; firstStep = false;
            requestAnimationFrame(loop);
        }, 600);
    }

    // ====== PIKACHU ENCOUNTER ======
    let pThrow = 0;
    function startPikachu() {
        pThrow = 0; resetUI();
        document.getElementById('pokemon-img').src = PIKACHU_URL;
        document.getElementById('enc-name-badge').textContent = 'PIKACHU Lv.99';
        setMsg('A wild Pikachu! Use the power slider and click to throw!');
        startSlider();
        document.getElementById('held-item').onclick = pikachuThrow;
    }

    function pikachuThrow() {
        pThrow++; stopSlider(); addFrustration(15);
        const ball = document.getElementById('thrown-ball');
        const held = document.getElementById('held-item');
        const sprite = document.getElementById('pokemon-sprite');
        const enc = document.getElementById('encounter-section');
        held.style.opacity = '0'; ball.style.opacity = '1';

        if (pThrow === 1) {
            gsap.to(ball, { y: -200, scale: 1.5, duration: 0.5, ease: 'power2.out', onComplete: () => {
                document.getElementById('thrown-ball-img').style.display = 'none';
                ball.innerHTML += '<span style="font-size:48px;position:absolute;top:0;left:50%;transform:translateX(-50%)">💥</span>';
                gsap.to(ball, { scale: 2.5, opacity: 0, duration: 0.4, onComplete: () => {
                    ball.querySelector('span')?.remove();
                    document.getElementById('thrown-ball-img').style.display = '';
                    gsap.set(ball, { y: 0, scale: 1, opacity: 0 });
                    held.style.opacity = '1';
                    setMsg("What a waste, just like your ex. 💔");
                    setTimeout(() => { setMsg('Try again...'); startSlider(); }, 2500);
                }});
            }});
        } else if (pThrow === 2) {
            gsap.to(ball, { y: -280, scale: 0.6, duration: 0.6, onComplete: () => {
                ball.style.opacity = '0';
                showSpeech("Nice try, noob! 🏐");
                setTimeout(() => {
                    hideSpeech(); ball.style.opacity = '1';
                    gsap.fromTo(ball, { y: -280, scale: 0.3 }, { y: 100, scale: 8, duration: 0.6, ease: 'power3.in', onComplete: () => {
                        ball.style.opacity = '0';
                        setMsg("Patt se headshot! 💀");
                        // Camera shake!
                        enc.classList.add('camera-shake-heavy');
                        setTimeout(() => enc.classList.remove('camera-shake-heavy'), 1200);
                        setTimeout(() => {
                            gsap.set(ball, { y: 0, scale: 1 });
                            held.style.opacity = '1';
                            setMsg("One more throw... third time's the charm?");
                            startSlider();
                        }, 2500);
                    }});
                }, 1500);
            }});
        } else if (pThrow === 3) {
            gsap.to(ball, { y: -150, duration: 0.3, onComplete: () => {
                ball.style.opacity = '0';
                const flash = document.getElementById('flashbang');
                flash.style.opacity = '1';
                playFlashSound();
                setTimeout(() => {
                    gsap.to(flash, { opacity: 0, duration: 2, onComplete: () => {
                        document.getElementById('pokemon-img').src = '';
                        sprite.innerHTML = '<span style="font-size:96px">💩</span>';
                        setMsg("Pikachu fled. Just like your e-");
                        held.onclick = null; addFrustration(25);
                        setTimeout(() => { encountersDone = 1; exitEnc(); }, 3000);
                    }});
                }, 200);
            }});
        }
    }

    // ====== P. DIDDY-MON ENCOUNTER ======
    let dThrow = 0;
    function startDiddy() {
        dThrow = 0; resetUI();
        const img = document.getElementById('pokemon-img');
        img.src = 'assets/piddymon.png';
        document.getElementById('pokemon-sprite').classList.add('glitched-sprite');
        document.getElementById('enc-name-badge').textContent = 'P. DIDDY-MON Lv.???';
        setMsg('Wild P. DIDDY-MON blocks your path! Click to throw!');
        startSlider();
        document.getElementById('held-item').onclick = diddyThrow;
    }

    function diddyThrow() {
        dThrow++; stopSlider(); addFrustration(20);
        const ball = document.getElementById('thrown-ball');
        const held = document.getElementById('held-item');
        const sprite = document.getElementById('pokemon-sprite');
        held.style.opacity = '0'; ball.style.opacity = '1';

        if (dThrow === 1) {
            gsap.to(ball, { y: -280, scale: 0.5, duration: 0.6, onComplete: () => {
                ball.style.opacity = '0';
                gsap.to(sprite, { x: 80, duration: 0.2 });
                setTimeout(() => {
                    const f = document.createElement('div');
                    f.textContent = '🖕'; f.style.cssText = 'position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);font-size:80px;filter:blur(3px);z-index:10;';
                    sprite.parentElement.appendChild(f);
                    setTimeout(() => {
                        f.remove(); gsap.to(sprite, { x: 0, duration: 0.3 });
                        gsap.set(ball, { y: 0, scale: 1 });
                        held.style.opacity = '1';
                        setMsg("It dodged?! The audacity. 😤"); startSlider();
                    }, 1200);
                }, 300);
            }});
        } else if (dThrow === 2) {
            gsap.to(ball, { y: -280, scale: 0.5, duration: 0.6, onComplete: () => {
                ball.style.opacity = '0';
                showSpeech("Not my type. Use this instead. 🧴");
                setMsg("P. Diddy-mon rejected your Pokéball!");
                setTimeout(() => {
                    hideSpeech();
                    // Swap to baby oil bottle (blue tinted)
                    const hi = document.getElementById('held-item-img');
                    hi.src = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect x="22" y="8" width="20" height="8" rx="3" fill="#87CEEB"/><rect x="18" y="16" width="28" height="40" rx="6" fill="#B0E0FF" stroke="#4A90D9" stroke-width="2"/><rect x="24" y="20" width="16" height="12" rx="2" fill="white" opacity="0.5"/><text x="32" y="44" text-anchor="middle" font-size="8" fill="#4A90D9" font-weight="bold">OIL</text></svg>');
                    hi.className = 'w-16 h-16 drop-shadow-[0_0_15px_rgba(70,160,255,0.6)]';
                    held.style.opacity = '1';
                    gsap.fromTo(held, { scale: 0, rotation: -180 }, { scale: 1, rotation: 0, duration: 0.5, ease: 'back.out' });
                    // Update thrown ball too
                    document.getElementById('thrown-ball-img').src = hi.src;
                    setMsg("Your Pokéball became... Baby Oil?! Throw it!");
                    gsap.set(ball, { y: 0, scale: 1 }); startSlider();
                }, 2500);
            }});
        } else if (dThrow === 3) {
            gsap.to(ball, { y: -260, scale: 0.6, duration: 0.5, onComplete: () => {
                ball.style.opacity = '0';
                showSpeech("Uhhhhmmm papi 😏");
                setMsg("It... it liked it?!");
                gsap.to(sprite, { rotation: 5, duration: 0.15, repeat: 20, yoyo: true, onComplete: () => {
                    gsap.set(sprite, { rotation: 0 }); hideSpeech(); triggerNuke();
                }});
            }});
        }
    }

    function triggerNuke() {
        const enc = document.getElementById('encounter-section');
        const nuke = document.getElementById('nuke-overlay');
        const nm = document.getElementById('nuke-msg');
        enc.classList.add('camera-shake-heavy');
        addFrustration(40);
        setTimeout(() => {
            enc.classList.remove('camera-shake-heavy');
            nuke.style.opacity = '1'; nuke.style.pointerEvents = 'all';
            playFlashSound();
            setTimeout(() => {
                nm.style.opacity = '1';
                nm.querySelector('p').textContent = "It was cute though, but u ain't catching me. 💅";
                setTimeout(() => location.reload(), 3500);
            }, 2500);
        }, 1500);
    }

    function playFlashSound() {
        try {
            const a = new (window.AudioContext || window.webkitAudioContext)();
            const o = a.createOscillator(), g = a.createGain();
            o.type = 'sine';
            o.frequency.setValueAtTime(3000, a.currentTime);
            o.frequency.exponentialRampToValueAtTime(800, a.currentTime + 2);
            g.gain.setValueAtTime(0.3, a.currentTime);
            g.gain.exponentialRampToValueAtTime(0.001, a.currentTime + 2);
            o.connect(g); g.connect(a.destination); o.start(); o.stop(a.currentTime + 2);
        } catch (e) {}
    }
})();
