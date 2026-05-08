// Retrieve saved mood settings or fall back to defaults
const savedMood = localStorage.getItem('selectedMoodColor') || '#FFFFFF';
const savedName = localStorage.getItem('selectedMoodName') || 'Normal';

// Apply the main accent color to the CSS root
document.documentElement.style.setProperty('--accent-main', savedMood);

// Set the glow effect: uses a specific RGBA for white and hex transparency for others
document.documentElement.style.setProperty('--accent-glow', savedMood === '#FFFFFF' ? 'rgba(255,255,255,0.4)' : `${savedMood}66`);

// MAIN PAGE LOGIC
window.addEventListener('DOMContentLoaded', () => {
    const wrapper = document.querySelector('.reveal-wrapper');
    const navbar = document.querySelector('#navbar');
    const cards = gsap.utils.toArray(".stat-card");
    
    const total = cards.length;
    let order = Array.from({ length: total }, (_, i) => i);
    let isAnimating = false;

    // Defines the stagger offset for the card stack
    const cardDist = 45;   
    const vertDist = 55;   

    // Calculates 3D coordinates and stacking order
    const getSlot = (i) => ({
        x: i * cardDist,
        y: -i * vertDist,
        z: -i * 100,
        zIndex: total - i
    });

    // Initialize cards and prevent animation conflicts on specific elements
    cards.forEach((card, i) => {
        const slot = getSlot(i);
        gsap.set(card, {
            x: slot.x,
            y: slot.y,
            z: slot.z,
            zIndex: slot.zIndex,
            rotationZ: 0,
            transformOrigin: "bottom left"
        });

        card.addEventListener("click", (e) => {
            // Stops the swap if interactive elements inside the card are clicked
            if (e.target.closest('a') || e.target.closest('button') || e.target.closest('.mix-grid img')) return; 
            if (!isAnimating) swap();
        });
    });

    // Syncs the mood controller dots with the saved state
    document.querySelectorAll('.mood-dot').forEach(dot => {
        if (dot.getAttribute('data-name') === savedName) {
            dot.classList.add('active-dot');
        }
    });

    // ENTRANCE ANIMATION
    if (wrapper || navbar) {
        const tlEntrance = gsap.timeline();

        gsap.set(navbar, { transformOrigin: "top center" });

        // SMOOTH REVEAL: Fades everything in and scales it down to its normal size
        tlEntrance.to([wrapper, navbar], {
            opacity: 1,
            scale: 1,
            y: 0,
            duration: 1.8,
            ease: "expo.out", 
            stagger: 0,
            onStart: () => {
                if (wrapper) wrapper.style.visibility = "visible";
                if (navbar) navbar.style.pointerEvents = "auto";
            }
        });
        
        // Animate mood dots popping in with a delay overlap
        tlEntrance.from(".mood-dot", {
            scale: 0,
            duration: 1,
            stagger: 0.05,
            ease: "back.out(1.7)"
        }, "-=1.2");
    }

    //CARD SHUFFLE
    const swap = () => {
        isAnimating = true;
        const frontIdx = order[0];
        const restIdx = order.slice(1);
        const frontEl = cards[frontIdx];

        const tl = gsap.timeline({
            onComplete: () => { 
                // Update the list so the computer knows which card is now on top
                order = [...restIdx, frontIdx]; 
                isAnimating = false; 
            }
        });

        // Drop the top card out of view
        tl.to(frontEl, { 
            y: "+=600", 
            rotationZ: 10,
            opacity: 0, 
            duration: 0.5, 
            ease: "power2.in" 
        });

        // Slide all remaining cards forward to their new positions
        restIdx.forEach((idx, i) => {
            const slot = getSlot(i);
            tl.to(cards[idx], {
                x: slot.x,
                y: slot.y,
                z: slot.z,
                zIndex: slot.zIndex,
                duration: 0.8,
                ease: "power2.inOut"
            }, 0.04);
        });

        // Move the original top card to the back of the stack
        const backSlot = getSlot(total - 1);
        tl.set(frontEl, { zIndex: backSlot.zIndex });
        tl.to(frontEl, {
            x: backSlot.x,
            y: backSlot.y,
            z: backSlot.z,
            rotationZ: 0, 
            opacity: 1,
            duration: 0.5,
            ease: "power2.out"
        });
    };
});


// MOUSE TRACKING (BAR GRAPH) 
const bars = document.querySelectorAll('.bar-column');

bars.forEach(bar => {
    bar.addEventListener('mousemove', (e) => {
        // Gets the exact boundaries of the bar
        const rect = bar.getBoundingClientRect();
        
        // Calculates coordinates relative to the top-left of the bar
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        
        // Updates CSS variables for real-time glow tracking
        bar.style.setProperty('--mouse-x', `${x}px`);
        bar.style.setProperty('--mouse-y', `${y}px`);
    });
});



//ALBUM SHELF AND MODAL LOGIC
const albumDatabase = {

    "self-titled": {
        year: "December 13, 2013",
        label: "Parkwood Entertainment, Columbia Records",
        description: "A revolutionary surprise release that reshaped how albums are delivered and experienced, this project is both intimate and commanding. Beyoncé explores womanhood, sexuality, motherhood, and personal power with striking confidence and control. Each track is paired with a visual, turning the album into a full cinematic experience rather than just a collection of songs. Sonically, it blends R&B, pop, and experimental elements, creating a sound that feels both polished and daring. The themes are unapologetic, sensual, and deeply personal, reflecting her growth as an artist and a woman. It stands as a bold declaration of artistic independence and cultural influence.",
        backstory: "This album is my number one favorite Beyoncé album. It is also the first album of hers that I listened to when I became a fan. From the very first time I played it, it already left a strong impression on me because of its sound, message, and overall artistic direction. It made me appreciate her creativity and talent even more, and it helped me understand why she is considered one of the most influential artists in music. Every track feels meaningful to me in its own way, which is why I never get tired of listening to it. Even now, it still holds a special place in my listening habits, and it consistently appears as my top album in my Spotify Wrapped every year.",
        albumLink: "https://open.spotify.com/album/2UJwKSBUz6rtW4QLK74kQu?si=BAPCwLvARemEYVoJsHs-ig",
        videoUrl: "video/self-titled.mp4",
        videoCopyright: "All rights to the music and clips used in this video belong to their respective owners. No copyright infringement is intended",
        tracks: [
            { num: "01", name: "Pretty Hurts", time: "4:17", preview: "audio/pretty-hurts-prev.mp3" },
            { num: "02", name: "Haunted", time: "6:09", preview: "audio/haunted-prev.mp3" },
            { num: "03", name: "Drunk in Love", time: "5:23", preview: "audio/drunk-in-love-prev.mp3"},
            { num: "04", name: "Blow", time: "5:09", preview: "audio/blow-prev.mp3" },
            { num: "05", name: "No Angel", time: "3:48", preview: "audio/no-angel-prev.mp3" },
            { num: "06", name: "Partition", time: "5:19", preview: "audio/partition-prev.mp3" },
            { num: "07", name: "Jealous", time: "3:04", preview: "audio/jealous-prev.mp3" },
            { num: "08", name: "Rocket", time: "6:31", preview: "audio/rocket-prev.mp3" },
            { num: "09", name: "Mine", time: "6:18", preview: "audio/mine-prev.mp3" },
            { num: "10", name: "XO", time: "3:36", preview: "audio/XO-prev.mp3" },
            { num: "12", name: "Superpower", time: "4:36", preview: "audio/superpower-prev.mp3" },
            { num: "13", name: "Heaven", time: "3:56", preview: "audio/heaven-prev.mp3" },
            { num: "14", name: "Blue", time: "4:26", preview: "audio/blue-prev.mp3" },
            { num: "1:2", name: "7/11", time: "3:33", preview: "audio/711-prev.mp3" },
            { num: "2:2", name: "Flawless Remix", time: "3:54", preview: "audio/flawless-prev.mp3" }
        ]
    },

    "anti": {
        year: "January 28, 2016",
        label: "Westbury Road, Roc Nation",
        description: "ANTI is a deeply personal and rebellious project that marks Rihanna’s departure from formulaic pop. The album embraces a darker, more atmospheric sound, blending R&B, soul, and alternative influences. Lyrically, it dives into themes of love, detachment, self-worth, and emotional vulnerability. Rihanna’s vocal performances feel raw and unfiltered, showcasing a new level of depth and authenticity. The album intentionally resists mainstream expectations, choosing mood and storytelling over chart-friendly hits. It ultimately stands as a fearless expression of artistic freedom and individuality.",
        backstory: "I listen to this Rihanna album every time I miss her. This was her very last album released in 2016, and it’s been so long since I’ve heard her release new music. This album gives off such a cool, laid-back vibe. It was actually the first album I ever listened to from her. I discovered it during the time when I was really a big fan of Superfruit, who used to do music covers. They made a medley of songs from this album, and I got so obsessed with it that after that, I told myself I needed to listen to the full album. And since then, it has remained one of my favorites from her.",
        albumLink: "https://open.spotify.com/album/4UlGauD7ROb3YbVOFMgW5u?si=o2ap2h3QS4OFwra_B-yDlA",
        videoUrl: "video/anti.mp4",
        videoCopyright: "All rights to the music and clips used in this video belong to their respective owners. No copyright infringement is intended",
        tracks: [
            { num: "01", name: "Consideration", time: "2:41", preview: "audio/consideration-prev.mp3" },
            { num: "02", name: "James Joint", time: "1:12", preview: "audio/james-joint-prev.mp3" },
            { num: "03", name: "Kiss It Better", time: "4:13", preview: "audio/kiss-it-better-prev.mp3" },
            { num: "04", name: "Work", time: "3:39", preview: "audio/work-prev.mp3" },
            { num: "05", name: "Desperado", time: "3:06", preview: "audio/desperado-prev.mp3" },
            { num: "06", name: "Woo", time: "3:55", preview: "audio/woo-prev.mp3" },
            { num: "07", name: "Needed Me", time: "3:11", preview: "audio/needed-me-prev.mp3" },
            { num: "08", name: "Yeah, I Said It", time: "2:13", preview: "audio/yeah-prev.mp3" },
            { num: "09", name: "Same Ol' Mistakes", time: "6:37", preview: "audio/mistakes-prev.mp3" },
            { num: "10", name: "Never Ending", time: "3:22", preview: "audio/never-ending-prev.mp3" },
            { num: "11", name: "Love on the Brain", time: "3:44", preview: "audio/love-prev.mp3" },
            { num: "12", name: "Higher", time: "2:00", preview: "audio/higher-prev.mp3" },
            { num: "13", name: "Close to You", time: "3:43", preview: "audio/close-prev.mp3" },
            { num: "14", name: "Goodnight Gotham", time: "1:28", preview: "audio/gnight-prev.mp3" },
            { num: "16", name: "Sex with Me", time: "3:26", preview: "audio/s-prev.mp3" },
        ]
    },

    "lemonade": {
        year: "April 23, 2016",
        label: "Parkwood Entertainment, Columbia Records",
        description: "Lemonade is a powerful visual and sonic narrative that explores betrayal, anger, forgiveness, and healing. It tells a deeply personal story while also reflecting broader themes of Black identity, heritage, and resilience. The album seamlessly blends genres like blues, rock, country, and hip-hop, showcasing Beyoncé’s versatility. Its accompanying film elevates the experience, adding layers of poetry, symbolism, and cultural commentary. Each track represents a different emotional stage, making the album feel like a journey rather than a static body of work. It remains one of the most impactful and culturally significant albums of its time.",
        backstory: "Lemonade is such an iconic album from Beyoncé. The storytelling here is on another level. There were rumors that it was about Jay-Z’s infidelity, and whether that’s true or not, the emotions in it feel so real. The visuals are also stunning—like you’re just in awe the whole time. This era was also very controversial, but in my opinion, it deserves all the praise. It really shows Beyoncé’s creativity, artistry, and passion for music. It’s definitely a must-listen album.",
        albumLink: "https://open.spotify.com/album/7dK54iZuOxXFarGhXwEXfF?si=ddkH0sugS86AyEOr5aRDHw",
        videoUrl: "video/lemonade.mp4",
        videoCopyright: "All rights to the music and clips used in this video belong to their respective owners. No copyright infringement is intended",
        tracks: [
            { num: "01", name: "Pray You Catch Me", time: "3:15", preview: "audio/pray-prev.mp3" },
            { num: "02", name: "Hold Up", time: "3:41", preview: "audio/hold-up-prev.mp3" },
            { num: "05", name: "6 Inch", time: "4:20", preview: "audio/6-inch-prev.mp3" },
            { num: "06", name: "Daddy Lessons", time: "4:47", preview: "audio/daddy-lessons-prev.mp3" },
            { num: "07", name: "Love Drought", time: "3:57", preview: "audio/love-drought-prev.mp3" },
            { num: "08", name: "Sandcastles", time: "3:02", preview: "audio/sandcastles-prev.mp3" },
            { num: "09", name: "Forward", time: "1:19", preview: "audio/forward-prev.mp3" },
            { num: "10", name: "Freedom", time: "4:49", preview: "audio/freedom-prev.mp3" },
            { num: "11", name: "All Night", time: "5:22", preview: "audio/all-night-prev.mp3" },
            { num: "12", name: "Formation", time: "3:26", preview: "audio/formation-prev.mp3"}
        ]
    },

    "cowboy": {
        year: "March 29, 2024",
        label: "Parkwood Entertainment / Columbia Records",
        description: "Cowboy Carter reimagines country music through Beyoncé’s unique perspective and heritage. The album challenges genre boundaries while reclaiming space in traditionally exclusive genres. It blends country, soul, and modern influences into a fresh, cohesive sound. The storytelling focuses on identity, freedom, and cultural roots. It stands as both a tribute to tradition and a bold step forward.",
        backstory: "Cowboy Carter is Beyoncé’s latest album. At first, I didn’t really like it because it’s country-inspired, and I wasn’t used to that style from her. But I gave it another chance and really listened closely—and I ended up asking myself, “Why is this actually so good?” The lyrics are so deep and meaningful. It feels like her response to people who doubted her, saying she wasn’t “country enough” to make a country album. But she proved everyone wrong and created a beautiful masterpiece. I honestly regret not appreciating it right away. It’s really a powerful and well-made album.",
        albumLink: "https://open.spotify.com/album/6BzxX6zkDsYKFJ04ziU5xQ?si=nLJp3BlvSreY4hweHDo92A",
        videoUrl: "video/cowboy.mp4",
        videoCopyright: "All rights to the music and clips used in this video belong to their respective owners. No copyright infringement is intended",
        tracks: [
            { num: "01", name: "American Requiem", time: "5:25", preview: "audio/american-prev.mp3" },
            { num: "02", name: "Blackbiird", time: "2:11", preview: "audio/blackbird-prev.mp3" },
            { num: "03", name: "16 Carriages", time: "3:53", preview: "audio/16-prev.mp3" },
            { num: "04", name: "Protector", time: "3:04", preview: "audio/protector-prev.mp3" },
            { num: "07", name: "Texas Hold 'Em", time: "3:53", preview: "audio/texas-prev.mp3" },
            { num: "10", name: "Jolene", time: "3:09", preview: "audio/jolene-prev.mp3" },
            { num: "11", name: "Daughter", time: "3:23", preview: "audio/daughter-prev.mp3" },
            { num: "12", name: "Spaghettii", time: "2:38", preview: "audio/spaghetti-prev.mp3" },
            { num: "16", name: "II Most Wanted", time: "3:28", preview: "audio/wanted-prev.mp3" },
            { num: "17", name: "Levii's Jeans", time: "4:17", preview: "audio/jeans-prev.mp3" },
            { num: "18", name: "Flamenco", time: "1:40", preview: "audio/flamenco-prev.mp3" },
            { num: "20", name: "Ya Ya", time: "4:34", preview: "audio/yaya-prev.mp3" },
            { num: "24", name: "II Hands II Heaven", time: "5:41", preview: "audio/hands-prev.mp3" },
            { num: "25", name: "Tyrant", time: "4:10", preview: "audio/tyrant-prev.mp3" },
            { num: "26", name: "Sweet ★ Honey ★ Buckiin'", time: "4:56", preview: "audio/SHB-prev.mp3" },
            { num: "27", name: "Amen", time: "2:25", preview: "audio/amen-prev.mp3" }
        ]
    },

    "silk": {
        year: "November 12, 2021",
        label: "Aftermath Entertainment, Atlantic Records",
        description: "This album is a luxurious throwback to 70s soul and R&B, crafted with precision and charm. Silk Sonic blends smooth vocals, live instrumentation, and playful storytelling to create a cohesive retro experience. Themes of romance, heartbreak, and indulgence are delivered with both sincerity and humor. The production is warm and rich, capturing the essence of classic soul records while still feeling modern. Each track flows effortlessly into the next, maintaining a consistent mood throughout. It’s a celebration of timeless sound and musical craftsmanship.",
        backstory: "During the pandemic, I was obsessed with An Evening with Silk Sonic by Bruno Mars and Anderson .Paak. I remember playing it almost every single day—it was constantly on repeat in my room, especially during late nights when everything felt quiet. Bruno Mars and Anderson .Paak’s collaboration was something I didn’t know I needed until it existed. Their chemistry is unreal, and it feels like they were made to create music together. Every song sounds smooth, warm, and nostalgic, like it’s coming straight from another era.",
        albumLink: "https://open.spotify.com/album/1YgekJJTEueWDaMr7BYqPk?si=yY32UFzKQaS4vlCaQ9ZZxw",
        videoUrl: "video/silk.mp4",
        videoCopyright: "All rights to the music and clips used in this video belong to their respective owners. No copyright infringement is intended",
        tracks: [
            { num: "02", name: "Leave the Door Open", time: "4:02", preview: "audio/leave-door-prev.mp3" },
            { num: "03", name: "Fly as Me", time: "3:39", preview: "audio/fly-as-me-prev.mp3" },
            { num: "04", name: "After Last Night", time: "4:05", preview: "audio/after-last-night-prev.mp3" },
            { num: "05", name: "Smokin Out the Window", time: "3:17", preview: "audio/smoking-prev.mp3" },
            { num: "06", name: "Put on a Smile", time: "4:16", preview: "audio/put-smile-prev.mp3" },
            { num: "07", name: "777", time: "2:56", preview: "audio/777-prev.mp3" },
            { num: "08", name: "Skate", time: "3:51", preview: "audio/skate-prev.mp3" },
            { num: "09", name: "Love's Train", time: "5:07", preview: "audio/love-train-prev.mp3" },
            { num: "10", name: "Blast Off", time: "4:44", preview: "audio/blast-off-prev.mp3" },
        ]
    },

    "dawn": {
        year: "January 7, 2022",
        label: "XO, Republic Records",
        description: "Dawn FM is a conceptual album set within a surreal radio station guiding listeners through a purgatory-like state. The project explores themes of mortality, regret, redemption, and the afterlife. Its synth-heavy production creates an eerie yet captivating atmosphere inspired by 80s pop and electronic music. The transitions and narration give the album a continuous, almost cinematic flow. The Weeknd uses this concept to reflect on his past actions and inner struggles. It’s both introspective and immersive, offering a unique listening experience.",
        backstory: "I was so excited when The Weeknd announced this album. I remember waiting for it to drop on Spotify, and when I finally listened to it, it felt like I was floating in space. What I love about this album is how creative the concept is—it feels like a radio broadcast mixed with a story about The Weeknd in the afterlife. I really admire how he connects all his albums together. There are absolutely no skips in this one. The transitions between songs are so smooth that you don’t even notice you’re already on the next track. I still come back to this album until now.",
        albumLink: "https://open.spotify.com/album/2nLOHgzXzwFEpl62zAgCEC?si=jpTN5md6RVaqql7xlsvqpw",
        videoUrl: "video/dawn.mp4",
        videoCopyright: "All rights to the music and clips used in this video belong to their respective owners. No copyright infringement is intended",
        tracks: [
            { num: "01", name: "Dawn FM", time: "1:36", preview: "audio/dawn-fm-prev.mp3" },
            { num: "02", name: "Gasoline", time: "3:32", preview: "audio/gasoline-prev.mp3" },
            { num: "03", name: "How Do I Make You Love Me?", time: "3:34", preview: "audio/how-prev.mp3" },
            { num: "04", name: "Take My Breath", time: "5:39", preview: "audio/take-my-breath-prev.mp3" },
            { num: "05", name: "Sacrifice", time: "3:08", preview: "audio/sacrifice-prev.mp3" },
            { num: "07", name: "Out of Time", time: "3:34", preview: "audio/out-of-time.mp3" },
            { num: "08", name: "Here We Go... Again", time: "3:29", preview: "audio/here-we-go-again-prev.mp3" },
            { num: "09", name: "Best Friends", time: "2:43", preview: "audio/bff-prev.mp3" },
            { num: "10", name: "Is There Someone Else?", time: "3:19", preview: "audio/someone-else-prev.mp3" },
            { num: "11", name: "Starry Eyes", time: "2:28", preview: "audio/starry-eyes-prev.mp3" },
            { num: "13", name: "Don't Break My Heart", time: "3:25", preview: "audio/dont-break-prev.mp3" },
            { num: "14", name: "I Heard You're Married", time: "4:23", preview: "audio/married-prev.mp3" },
            { num: "15", name: "Less Than Zero", time: "3:31", preview: "audio/less-than-zero-prev.mp3" },
            { num: "16", name: "Phantom Regret by Jim", time: "2:59", preview: "audio/phantom-prev.mp3" }
        ]
    },

    "after": {
        year: "March 20, 2020",
        label: "XO, Republic Records",
        description: "After Hours is a dark and emotionally intense exploration of loneliness, heartbreak, and self-destruction. The album blends moody R&B with shimmering synth-pop, creating a striking contrast between sound and subject matter. Its narrative follows a character navigating fame, excess, and regret in a neon-lit world. The visuals and aesthetic of the era further enhance its storytelling. Each track contributes to a cohesive emotional arc. It stands as one of The Weeknd’s most critically acclaimed and defining works.",
        backstory: "After Hours was the first album I ever listened to from The Weeknd during the pandemic. This is also the reason I became really obsessed with him as an artist. His albums feel like they are all connected in one universe, and that’s what makes it so special. This album has such strong late-night vibes. It’s perfect for when you’re alone, thinking, or just vibing in the dark.",
        albumLink: "https://open.spotify.com/album/4yP0hdKOZPNshxUOjY0cZj?si=_Sm8iSAtSu-4crQwHPHUgA",
        videoUrl: "video/after.mp4",
        videoCopyright: "All rights to the music and clips used in this video belong to their respective owners. No copyright infringement is intended",
        tracks: [
            { num: "01", name: "Alone Again", time: "4:10", preview: "audio/alone-again-prev.mp3"},
            { num: "02", name: "Too Late", time: "3:59", preview: "audio/too-late-prev.mp3" },
            { num: "03", name: "Hardest to Love", time: "3:31", preview: "audio/hardest-to-love-prev.mp3" },
            { num: "04", name: "Scared to Live", time: "3:11", preview: "audio/scared-to-live-prev.mp3" },
            { num: "05", name: "Snowchild", time: "4:07", preview: "audio/snowchild-prev.mp3" },
            { num: "06", name: "Escape from LA", time: "5:55", preview: "audio/escape-prev.mp3" },
            { num: "07", name: "Heartless", time: "3:18", preview: "audio/heartless-prev.mp3" },
            { num: "08", name: "Faith", time: "4:43", preview: "audio/faith-prev.mp3" },
            { num: "09", name: "Blinding Lights", time: "3:20", preview: "audio/blinding-lights-prev.mp3" },
            { num: "10", name: "In Your Eyes", time: "3:58", preview: "audio/in-your-eyes-prev.mp3" },
            { num: "11", name: "Save Your Tears", time: "3:35", preview: "audio/save-your-tears-prev.mp3" },
            { num: "12", name: "Repeat After Me (Interlude)", time: "3:15", preview: "audio/repeat-prev.mp3" },
            { num: "13", name: "After Hours", time: "6:01", preview: "audio/after-hours-prev.mp3" },
            { num: "14", name: "Until I Bleed Out", time: "3:10", preview: "audio/bleed-prev.mp3" }
        ]
    },

    "planet": {
        year: "June 25, 2021",
        label: "Kemosabe Records, RCA Records",
        description: "Planet Her creates a vibrant, futuristic universe where femininity and power take center stage. Doja Cat effortlessly blends pop, rap, and R&B, showcasing her versatility as an artist. The album explores themes of love, desire, confidence, and self-expression. Its production is sleek, colorful, and filled with catchy, high-energy moments. The concept of a fictional planet adds a playful and imaginative layer to the project. It’s a bold and polished representation of modern pop music.",
        backstory: "I didn’t expect that I would end up listening to a full Doja Cat album, but after hearing some of her popular tracks, I got curious and decided to listen to the whole thing. And honestly—I was surprised in the best way. Every track makes you want to dance. It’s so fun, energetic, and addictive. Doja Cat is such a talented rapper and performer. The album is just full of playful energy and confidence.",
        albumLink: "https://open.spotify.com/album/1nAQbHeOWTfQzbOoFrvndW?si=2gZuKEutRASWZLeUgjuPMw",
        videoUrl: "video/planet.mp4",
        videoCopyright: "All rights to the music and clips used in this video belong to their respective owners. No copyright infringement is intended",
        tracks: [
            { num: "01", name: "Woman", time: "2:52", preview: "audio/woman-prev.mp3"  },
            { num: "02", name: "Naked", time: "3:43", preview: "audio/naked-prev.mp3"  },
            { num: "03", name: "Payday", time: "3:32", preview: "audio/payday-prev.mp3"  },
            { num: "04", name: "Get Into It (Yuh)", time: "2:18", preview: "audio/yuh-prev.mp3"  },
            { num: "05", name: "Need to Know", time: "3:30", preview: "audio/need-to-know-prev.mp3"  },
            { num: "06", name: "I Don't Do Drugs", time: "3:08", preview: "audio/drugs-prev.mp3"  },
            { num: "07", name: "Love to Dream", time: "3:36", preview: "audio/love-to-dream-prev.mp3"  },
            { num: "08", name: "You Right", time: "3:06", preview: "audio/you-right-prev.mp3"  },
            { num: "09", name: "Been Like This", time: "2:57", preview: "audio/been-like-this-prev.mp3"  },
            { num: "10", name: "Options", time: "2:39", preview: "audio/options-prev.mp3"  },
            { num: "11", name: "Ain't Shit", time: "2:54", preview: "audio/AS-prev.mp3"  },
            { num: "12", name: "Imagine", time: "2:28", preview: "audio/imagine-prev.mp3"  },
            { num: "13", name: "Alone", time: "3:10", preview: "audio/alone-prev.mp3" },
            { num: "14", name: "Kiss Me More", time: "3:28", preview: "audio/kiss-me-more-prev.mp3" }
        ]
    },

    "renaissance": {
        year: "July 29, 2022",
        label: "Parkwood Entertainment, Columbia Records",
        description: "Renaissance is a high-energy celebration of dance, freedom, and self-expression rooted in house and disco music. The album pays homage to queer culture and the history of club music. Its seamless transitions encourage listeners to experience it as one continuous mix. The themes focus on liberation, joy, and reclaiming space. Beyoncé embraces a more carefree and experimental approach. It’s both a tribute to the past and a vibrant reimagining of dance music.",
        backstory: "Beyoncé’s Renaissance album is another one that will really make you tired—in a good way—because you’ll keep dancing the whole time. I was so excited because it came out after Lemonade in 2016, and it felt like a long-awaited comeback. I was honestly jealous of people who got to attend the Renaissance Tour. I did watch the concert film in the cinema though, and wow—she still has it. No one does it like her. I really had to stop myself from dancing in my seat. This album is perfect if you want hype, dance, and pure energy.",
        albumLink: "https://open.spotify.com/album/6FJxoadUE4JNVwWHghBwnb?si=q8vEiOF0TPuBExsgJd38MQ",
        videoUrl: "video/rennaisance.mp4",
        videoCopyright: "All rights to the music and clips used in this video belong to their respective owners. No copyright infringement is intended",
        tracks: [
            { num: "01", name: "I'm That Girl", time: "3:13", preview: "audio/im-that-girl-prev.mp3" },
            { num: "02", name: "Cozy", time: "3:30", preview: "audio/cozy-prev.mp3" },
            { num: "03", name: "Alien Superstar", time: "3:35", preview: "audio/alien-prev.mp3" },
            { num: "04", name: "Cuff It", time: "3:45", preview: "audio/cuff-it-prev.mp3" },
            { num: "05", name: "Energy", time: "1:56", preview: "audio/energy-prev.mp3" },
            { num: "06", name: "Break My Soul", time: "4:38", preview: "audio/break-my-soul-prev.mp3" },
            { num: "07", name: "Church Girl", time: "3:19", preview: "audio/church-girl-prev.mp3" },
            { num: "08", name: "Plastic Off the Sofa", time: "4:14", preview: "audio/sofa-prev.mp3" },
            { num: "09", name: "Virgo's Groove", time: "6:08", preview: "audio/virgo-prev.mp3" },
            { num: "11", name: "Heated", time: "4:20", preview: "audio/heated-prev.mp3" },
            { num: "12", name: "Thique", time: "4:04", preview: "audio/thique-prev.mp3" },
            { num: "14", name: "America Has a Problem", time: "4:20", preview: "audio/america-prev.mp3" },
            { num: "15", name: "Pure/Honey", time: "4:48", preview: "audio/pure-honey-prev.mp3" }
        ]
    },

     "tunnel": {
        year: "March 24, 2023",
        label: "Interscope Records, Polydor Records",
        description: "A deeply introspective album that explores themes of family, fame, and the fear of being forgotten through poetic and vulnerable songwriting.",
        backstory: "This Lana Del Rey album is just so good. The song Kintsugi actually made me cry. No one really does this genre like Lana. It has that soft, emotional indie vibe that just hits differently. It’s the perfect album to listen to when you want to feel your emotions at night, especially when you just want to sit with your thoughts.",
        albumLink: "https://open.spotify.com/album/5HOHne1wzItQlIYmLXLYfZ?si=lUh0EJIOQIC3GCeWgxMQeA",
        videoUrl: "video/tunnel.mp4",
        videoCopyright: "All rights to the music and clips used in this video belong to their respective owners. No copyright infringement is intended",
        tracks: [
            { num: "02", name: "Did You Know That There's a Tunnel Under Ocean Blvd", time: "4:45", preview: "audio/ocean-prev.mp3" },
            { num: "03", name: "Sweet", time: "3:34", preview: "audio/sweet-prev.mp3" },
            { num: "08", name: "Kintsugi", time: "6:18", preview: "audio/kintsugi-prev.mp3" },
            { num: "09", name: "Fingertips", time: "5:48", preview: "audio/fingertips-prev.mp3" },
            { num: "10", name: "Paris, Texas", time: "3:26", preview: "audio/paris-prev.mp3" },
            { num: "12", name: "Let the Light In", time: "4:38", preview: "audio/light-prev.mp3" },
            { num: "13", name: "Margaret", time: "5:39", preview: "audio/margaret-prev.mp3" },
            { num: "14", name: "Fishtail", time: "3:43", preview: "audio/fishtail-prev.mp3" },
        ]
    },

    "certified": {
        year: "September 3, 2021",
        label: "OVO Sound, Republic Records",
        description: "Certified Lover Boy explores the complexities of modern relationships, ego, and emotional vulnerability. Drake balances confidence with introspection throughout the album. The production leans into moody, atmospheric beats with melodic influences. Themes of love, heartbreak, and detachment are central to the project. It captures the feeling of late-night thoughts and unresolved emotions. The album presents both a guarded and revealing side of Drake.",
        backstory: "This is my favorite Drake album. I had it on loop during the pandemic as well, and I didn’t expect to enjoy it as much as I did since it’s mostly rap. But every track is surprisingly catchy and easy to listen to. It became part of my daily routine back then—especially at night. It brings back a lot of memories from that period in my life, so it’s not just music to me anymore. It’s also connected to a specific time and feeling.",
        albumLink: "https://open.spotify.com/album/3SpBlxme9WbeQdI9kx7KAV?si=mqjOEODWQRyQLFwuFONKDg",
        videoUrl: "video/certified.mp4",
        videoCopyright: "All rights to the music and clips used in this video belong to their respective owners. No copyright infringement is intended",
        tracks: [
            { num: "01", name: "Champagne Poetry", time: "5:36", preview: "audio/poetry-prev.mp3" },
            { num: "02", name: "Papi’s Home", time: "2:58", preview: "audio/papis-home-prev.mp3" },
            { num: "03", name: "Girls Want Girls", time: "3:41", preview: "audio/GWG-prev.mp3" },
            { num: "04", name: "In the Bible", time: "4:56", preview: "audio/bible-prev.mp3" },
            { num: "05", name: "Love All", time: "3:48", preview: "audio/love-all-prev.mp3" },
            { num: "06", name: "Fair Trade", time: "4:51", preview: "audio/fair-trade-prev.mp3" },
            { num: "07", name: "Way 2 Sexy", time: "4:17", preview: "audio/way2sexy-prev.mp3" },
            { num: "08", name: "TSU", time: "5:08", preview: "audio/TSU-prev.mp3" },
            { num: "09", name: "N 2 Deep", time: "4:15", preview: "audio/n2deep-prev.mp3" },
            { num: "10", name: "Pipe Down", time: "3:25", preview: "audio/pipe-down-prev.mp3" },
            { num: "11", name: "Yebba's Heartbreak", time: "2:13", preview: "audio/yebba-prev.mp3" },
            { num: "12", name: "No Friends in the Industry", time: "3:24", preview: "audio/industry-prev.mp3" },
            { num: "13", name: "Knife Talk", time: "4:02", preview: "audio/knife-prev.mp3" },
            { num: "14", name: "7am on Bridle Path", time: "3:59", preview: "audio/7-prev.mp3" },
            { num: "15", name: "Race My Mind", time: "4:29", preview: "audio/race-prev.mp3" },
            { num: "16", name: "Fountains", time: "3:18", preview: "audio/fountains-prev.mp3" },
            { num: "17", name: "Get Along Better", time: "4:49", preview: "audio/get-along-prev.mp3" },
            { num: "18", name: "You Only Live Twice", time: "3:33", preview: "audio/live-twice-prev.mp3" },
            { num: "19", name: "IMY2", time: "3:12", preview: "audio/IMY2-prev.mp3" },
            { num: "20", name: "Fuckin' Fans", time: "6:08", preview: "audio/fans-prev.mp3" },
            { num: "21", name: "The Remorse", time: "5:51", preview: "audio/remorse-prev.mp3" }
        ]
    },

    "norman": {
        year: "August 30, 2019",
        label: "Interscope and Polydor Records",
        description: "A melancholic yet beautiful reflection on love and the American dream, blending nostalgia with subtle cultural critique. Its cinematic songwriting and soft rock sound create a deeply emotional and timeless atmosphere.",
        backstory: "Another Lana Del Rey favorite of mine. This album is my go-to when I want something emotional but still calming. It’s also something I play when I’m studying or just trying to focus quietly. There’s no skip in it for me. Every track feels like its own small world, but they all connect into one emotional journey. It’s soft, reflective, and very comforting in a sad way.",
        albumLink: "https://open.spotify.com/album/5XpEKORZ4y6OrCZSKsi46A?si=ObYgCyeZQxSw4QW2--5H7A",
        videoUrl: "video/norman.mp4",
        videoCopyright: "All rights to the music and clips used in this video belong to their respective owners. No copyright infringement is intended",
        tracks: [
            { num: "01", name: "Norman Fucking Rockwell", time: "4:08", preview: "audio/norman-prev.mp3" },
            { num: "03", name: "Venice Bitch", time: "9:37", preview: "audio/venice-prev.mp3" },
            { num: "04", name: "Fuck it I love you", time: "3:38", preview: "audio/ILY-prev.mp3" },
            { num: "05", name: "Doin' Time", time: "3:22", preview: "audio/doin-prev.mp3" },
            { num: "06", name: "Love song", time: "3:49", preview: "audio/lovesong-prev.mp3" },
            { num: "07", name: "Cinnamon Girl", time: "5:00", preview: "audio/cinnamon-prev.mp3" },
            { num: "08", name: "How to disappear", time: "3:48", preview: "audio/disappear-prev.mp3" },
            { num: "09", name: "California", time: "5:05", preview: "audio/california-prev.mp3" },
            { num: "10", name: "The Next Best American Record", time: "5:49", preview: "audio/american-record-prev.mp3" },
            { num: "11", name: "The greatest", time: "5:00", preview: "audio/greatestLana-prev.mp3" },
            { num: "13", name: "Happiness is a butterfly", time: "4:32", preview: "audio/happiness-prev.mp3" },
        ]
    },

    "starboy": {
        year: "November 25, 2016",
        label: "XO, Republic Records",
        description: "A sleek and polished album that explores fame, excess, and personal reinvention in the spotlight. The Weeknd blends dark lyrical themes with bright, radio-friendly production, creating a striking contrast between sound and meaning. Throughout the album, he reflects on transformation, success, and the cost of living a luxurious lifestyle. Its mix of pop, R&B, and electronic influences gives it a futuristic and accessible feel. The project captures both the allure and emptiness of fame.",
        backstory: "Starboy by The Weeknd is such a great album. Once again, his storytelling is on point, and the production is incredibly catchy while still keeping that moody, late-night atmosphere he’s known for. “I Feel It Coming” will always have a special place in my heart—it’s just one of those songs that instantly makes me feel good no matter what mood I’m in. The collaboration with Daft Punk also made this era even more iconic. Their sound blended perfectly with his style.",
        albumLink: "https://open.spotify.com/album/2ODvWsOgouMbaA5xf0RkJe?si=ZYZECKetQTuW-lFnjMqinA",
        videoUrl: "video/starboy.mp4",
        videoCopyright: "All rights to the music and clips used in this video belong to their respective owners. No copyright infringement is intended",
        tracks: [
            { num: "01", name: "Starboy", time: "3:50", preview: "audio/starboy-prev.mp3" },
            { num: "02", name: "Party Monster", time: "4:09", preview: "audio/party-monster-prev.mp3" },
            { num: "04", name: "Reminder", time: "3:38", preview: "audio/reminder-prev.mp3" },
            { num: "05", name: "Rockin'", time: "3:52", preview: "audio/rockin-prev.mp3" },
            { num: "06", name: "Secrets", time: "4:25", preview: "audio/secrets-prev.mp3" },
            { num: "07", name: "True Colors", time: "3:26", preview: "audio/true-colors-prev.mp3" },
            { num: "08", name: "Stargirl Interlude", time: "1:51", preview: "audio/stargirl-prev.mp3" },
            { num: "09", name: "Sidewalks", time: "3:51", preview: "audio/sidewalks-prev.mp3" },
            { num: "10", name: "Six Feet Under", time: "3:57", preview: "audio/6-prev.mp3" },
            { num: "11", name: "Love to Lay", time: "3:43", preview: "audio/love-to-lay-prev.mp3" },
            { num: "12", name: "A Lonely Night", time: "3:40", preview: "audio/lonely-night-prev.mp3" },
            { num: "13", name: "Attention", time: "3:17", preview: "audio/TW-attention-prev.mp3" },
            { num: "14", name: "Ordinary Life", time: "3:41", preview: "audio/ordinary-life-prev.mp3" },
            { num: "15", name: "Nothing Without You", time: "3:18", preview: "audio/nothing-without-you-prev.mp3" },
            { num: "16", name: "All I Know", time: "5:21", preview: "audio/all-i-know-prev.mp3" },
            { num: "17", name: "Die for You", time: "4:20", preview: "audio/die-for-you-prev.mp3" },
            { num: "18", name: "I Feel It Coming", time: "4:29", preview: "audio/feel-it-coming-prev.mp3" }
        ]
    },

    "midnight": {
        year: "October 21, 2022",
        label: "Republic Records",
        description: "A dreamy and introspective album built around thoughts that surface during sleepless nights. Taylor Swift explores themes of anxiety, love, self-doubt, and personal reflection across the project. The soft, synth-pop production gives the album a hazy and intimate atmosphere. Each track feels like a late-night confession, drawing listeners into her inner world. It’s a subtle yet emotionally rich exploration of vulnerability and self-awareness.",
        backstory: "I really enjoyed this Taylor Swift album because of how relaxing and easy it is to listen to. It’s not overwhelming at all—it feels soft, warm, and comforting. It’s the type of album I can play every night without getting tired of it. It gives off a peaceful feeling, almost like winding down after a long day. It’s simple in the best way possible.",
        albumLink: "https://open.spotify.com/album/151w1FgRZfnKZA9FEcg9Z3?si=MVVi5ZIPTn2bPBfsCdUOew",
        videoUrl: "video/midnight.mp4",
        videoCopyright: "All rights to the music and clips used in this video belong to their respective owners. No copyright infringement is intended",
        tracks: [
            { num: "01", name: "Lavender Haze", time: "3:22", preview: "audio/lavender-prev.mp3" },
            { num: "02", name: "Maroon", time: "3:38", preview: "audio/maroon-prev.mp3" },
            { num: "03", name: "Anti-Hero", time: "3:20", preview: "audio/anti-prev.mp3" },
            { num: "04", name: "Snow on the Beach", time: "4:16", preview: "audio/snow-prev.mp3" },
            { num: "05", name: "You're on Your Own, Kid", time: "3:14", preview: "audio/kid-prev.mp3" },
            { num: "06", name: "Midnight Rain", time: "2:54", preview: "audio/midnight-rain-prev.mp3" },
            { num: "10", name: "Labyrinth", time: "4:08", preview: "audio/labrynth-prev.mp3" },
            { num: "12", name: "Sweet Nothing", time: "3:08", preview: "audio/sweet-nothing-prev.mp3" },
            { num: "13", name: "Mastermind", time: "3:11", preview: "audio/mastermind-prev.mp3" }
        ]
    },


    "hit": {
        year: "May 17, 2024",
        label: "Darkroom, Interscope Records",
        description: "This album explores the duality of emotional extremes—softness and intensity. Billie Eilish experiments with minimal yet impactful production. The themes revolve around identity, love, and inner conflict. Her vocals feel intimate, almost whisper-like at times. The album creates a deeply immersive atmosphere. It highlights her growth as an artist and storyteller.",
        backstory: "I’ve been a fan of Billie songs for years now, and I have a lot of favorites from her. This album really stood out to me because of how strong the tracklist is. Finneas’ production and backing vocals make everything sound so unique and emotional. Even though there was drama between fans of Billie and Beyoncé during the AOTY discussions, I still think this album is genuinely beautiful and well-made.",
        albumLink: "https://open.spotify.com/album/7aJuG4TFXa2hmE4z1yxc3n?si=v29qgqfQSMKVvoTIQ-cH1Q",
        videoUrl: "video/hit.mp4",
        videoCopyright: "All rights to the music and clips used in this video belong to their respective owners. No copyright infringement is intended",
        tracks: [
            { num: "02", name: "Lunch", time: "3:00", preview: "audio/lunch-prev.mp3" },
            { num: "03", name: "Chihiro", time: "5:03", preview: "audio/chichiro-prev.mp3" },
            { num: "04", name: "Birds of a Feather", time: "3:30", preview: "audio/birds-prev.mp3" },
            { num: "05", name: "Wildflower", time: "4:21", preview: "audio/wildflower-prev.mp3" },
            { num: "06", name: "The Greatest", time: "4:54", preview: "audio/BE-greatest-prev.mp3" },
            { num: "07", name: "L'Amour de Ma Vie", time: "5:33", preview: "audio/lamour-prev.mp3" },
            { num: "09", name: "Bittersuite", time: "4:58", preview: "audio/bittersuite-prev.mp3" },
            { num: "10", name: "Blue", time: "5:43", preview: "audio/BE-blue-prev.mp3" }
        ]
    },

    "sour": {
        year: "May 21, 2021",
        label: "Geffen Records",
        description: "A raw and emotionally charged debut that captures the chaos of teenage heartbreak and growing pains. Olivia Rodrigo explores jealousy, anger, insecurity, and vulnerability with striking honesty. The album blends pop-punk energy with soft, emotional ballads, creating a dynamic listening experience. Her storytelling feels personal yet universally relatable, especially for young listeners. It stands as a powerful introduction to her voice and artistry.",
        backstory: "During the pandemic, this Olivia Rodrigo album became one of my biggest obsessions. It felt like an emotional rollercoaster from start to finish. Every song felt like a different stage of heartbreak, anger, sadness, and acceptance. Listening to it felt like I was going through the same experiences she was singing about. That’s what made it so powerful—it felt real and relatable. This was also the first time I really got introduced to Olivia as an artist. Her songwriting is very direct but emotional, and that’s what makes it so impactful. Even now, I still associate this album with those pandemic nights and heavy emotions.",
        albumLink: "https://open.spotify.com/album/6s84u2TUpR3wdUv4NgKA2j?si=QEb-TF9wSgC6vNHoO73paQ",
        videoUrl: "video/sour.mp4",
        videoCopyright: "All rights to the music and clips used in this video belong to their respective owners. No copyright infringement is intended",
        tracks: [
            { num: "02", name: "traitor", time: "3:49", preview: "audio/traitor-prev.mp3" },
            { num: "03", name: "drivers license", time: "4:02", preview: "audio/driver-prev.mp3" },
            { num: "04", name: "1 step forward, 3 steps back", time: "2:43", preview: "audio/13-prev.mp3" },
            { num: "05", name: "deja vu", time: "3:35", preview: "audio/dejavu-prev.mp3" },
            { num: "06", name: "good 4 u", time: "2:58", preview: "audio/good4u-prev.mp3" },
            { num: "07", name: "enough for you", time: "3:22", preview: "audio/enough-prev.mp3" },
            { num: "08", name: "happier", time: "2:55", preview: "audio/happier-prev.mp3" },
            { num: "09", name: "jealousy, jealousy", time: "2:53", preview: "audio/jealousy-prev.mp3" },
            { num: "10", name: "favorite crime", time: "2:32", preview: "audio/crime-prev.mp3" },
            { num: "11", name: "hope ur ok", time: "3:29", preview: "audio/ok-prev.mp3" }
        ]
    },

};

// GLOBAL STATE & DOM INITIALIZATION
const shelves = document.querySelectorAll('.marquee-content');
const modal = document.getElementById('album-modal');
const modalImg = document.getElementById('modal-image');
const modalTitle = document.getElementById('modal-title');
const modalArtist = document.getElementById('modal-artist');
const modalYear = document.getElementById('modal-year');
const modalDesc = document.getElementById('modal-description'); 
const modalTracklist = document.getElementById('modal-tracklist');
const modalLabel = document.getElementById('modal-label');
const modalBackstory = document.getElementById('modal-backstory'); 
const modalAlbumLink = document.getElementById('modal-album-link'); 
const modalVideo = document.getElementById('modal-video'); 
const modalVideoCopyright = document.getElementById('modal-video-copyright');
const closeBtn = document.querySelector('.close-btn');

// Setting up the "brain" of the music player to keep track of what's playing
let currentAudio = new Audio(); 
let activeCapsule = null;
let currentSrc = ""; 

const PLAY_ICON = `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>`;
const PAUSE_ICON = `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/></svg>`;

// This handles the infinite scrolling album shelf and dragging behavior
shelves.forEach((shelf) => {
    const content = shelf.querySelector('.album-set');
    if (!content) return;

    // Clone the album sets so the scroll looks infinite
    shelf.appendChild(content.cloneNode(true));
    shelf.appendChild(content.cloneNode(true));
    
    let targetX = 0, currentX = 0, velocity = 0;
    let isDragging = false, lastMouseX = 0, dragDistance = 0;
    
    // Moves the shelf smoothly every frame
    const render = () => {
        const setWidth = content.offsetWidth;
        if (setWidth <= 0) return requestAnimationFrame(render);
        
        // If not dragging, let the shelf drift based on previous speed
        if (!isDragging) {
            velocity *= 0.95;
            targetX += velocity;
        }

        // Loop the shelf back to the start if it goes too far
        if (targetX <= -setWidth * 2) { targetX += setWidth; currentX += setWidth; }
        else if (targetX >= 0) { targetX -= setWidth; currentX -= setWidth; }
        
        // Use "Lerp" math to make the movement feel liquid and smooth
        currentX += (targetX - currentX) * 0.1;
        shelf.style.transform = `translateX(${currentX}px)`;
        requestAnimationFrame(render);
    };

    // Listen for when the user starts grabbing the shelf
    shelf.addEventListener('mousedown', (e) => {
        isDragging = true; 
        lastMouseX = e.pageX; 
        dragDistance = 0; 
        velocity = 0;
    });

    // Move the shelf based on how far the mouse travels
    window.addEventListener('mousemove', (e) => {
        if (!isDragging) return;
        const delta = e.pageX - lastMouseX;
        dragDistance += Math.abs(delta);
        targetX += delta * 1.5;
        velocity = delta;
        lastMouseX = e.pageX;
    });

    window.addEventListener('mouseup', () => { isDragging = false; });
    
    // ALBUM SELECTION: populates the modal with data attributes and database info
    shelf.querySelectorAll('.spine').forEach(spine => {
        spine.addEventListener('click', (e) => {
            
            // Only open if the user clicked, not if they were dragging
            if (dragDistance < 10) { 
                const el = e.currentTarget;
                const albumId = el.getAttribute('data-album-id');
                const album = albumDatabase[albumId];
                
                // Fill the modal with basic info from data attributes
                modalImg.src = el.getAttribute('data-cover');
                modalTitle.textContent = el.getAttribute('data-title') || "UNKNOWN ALBUM";
                modalArtist.textContent = el.getAttribute('data-artist') || "UNKNOWN ARTIST";
                
                // If we have extra details in our database, fill those in too
                if (album) {
                    modalYear.textContent = album.year;
                    modalLabel.textContent = album.label || "Independent"; 
                    modalDesc.textContent = album.description || "No description available.";
                    
                    if (modalBackstory) modalBackstory.textContent = album.backstory || "";
                    if (modalAlbumLink) modalAlbumLink.href = album.albumLink || "#";

                    // Handle the video preview section
                    const videoBox = document.querySelector('.video-box');
                    if (modalVideo && videoBox) {
                        if (album.videoUrl) {
                            modalVideo.src = album.videoUrl;
                            if (modalVideoCopyright) {
                                modalVideoCopyright.textContent = album.videoCopyright || "";
                            }
                            videoBox.style.display = "flex"; 
                            modalVideo.load();
                        } else {
                            videoBox.style.display = "none";
                            modalVideo.src = "";
                        }
                    }

                    // Dynamically generates the tracklist rows
                    const currentCover = el.getAttribute('data-cover');
                    const currentArtist = el.getAttribute('data-artist') || "Unknown Artist";

                    modalTracklist.innerHTML = album.tracks.map(track => `
                        <li class="m-track-capsule" onclick="playSnippet('${track.preview}', this)">
                            <span class="m-track-number">${track.num}</span>
                            <img src="${currentCover}" class="m-track-mini-cover">
                            <div class="m-track-details">
                                <span class="m-track-name">${track.name}</span>
                                <span class="m-track-artist-sub">${currentArtist}</span>
                            </div>
                            <div class="m-track-status">
                                <span class="m-track-duration">${track.time}</span>
                                <span class="m-play-btn-icon">${PLAY_ICON}</span>
                            </div>
                        </li>
                    `).join('');

                    modalTracklist.scrollTop = 0; 
                }
                modal.classList.add('active');
                document.body.classList.add('modal-open');

                const modalContent = document.querySelector('.modal-content');
                if (modalContent) modalContent.scrollTop = 0;
            }
        });
    });
    requestAnimationFrame(render);
});

// AUDIO PLAYER: Playback Controls & Metadata Sync
function playSnippet(url, element) {
    if (!url || url === "undefined" || url === "") return;

    const masterPlayBtn = document.getElementById('np-master-play');
    const npProgressFill = document.querySelector('.np-progress-fill');

    // Toggles play/pause if the same track is re-clicked
    if (currentSrc === url) {
        if (!currentAudio.paused) {
            currentAudio.pause();
            element.classList.remove('is-playing');
            if (masterPlayBtn) masterPlayBtn.innerHTML = PLAY_ICON;
        } else {
            currentAudio.play();
            element.classList.add('is-playing');
            if (masterPlayBtn) masterPlayBtn.innerHTML = PAUSE_ICON;
        }
        return;
    }

    // Stop the old song and start the new one
    if (activeCapsule) activeCapsule.classList.remove('is-playing');
    
    currentAudio.pause();
    currentAudio.src = url;
    currentSrc = url;
    currentAudio.load();
    
    const bentoVol = document.getElementById('np-volume-slider');
    currentAudio.volume = bentoVol ? bentoVol.value : 0.8;
    
    currentAudio.play().catch(err => console.error("Play failed:", err));

    // Update the "Now Playing" UI at the footer
    const trackName = element.querySelector('.m-track-name').textContent;
    const artistName = element.querySelector('.m-track-artist-sub').textContent;

    document.getElementById('np-name').textContent = trackName;
    document.getElementById('np-artist').textContent = artistName;
    document.getElementById('np-cover').src = element.querySelector('.m-track-mini-cover').src;

    // Update Footer Status
    const footerDisplay = document.getElementById('current-track-display');
    if (footerDisplay) {
        footerDisplay.textContent = `${trackName} - ${artistName}`;
    }

    if (masterPlayBtn) masterPlayBtn.innerHTML = PAUSE_ICON;

    // Update the progress bar as the song plays
    currentAudio.ontimeupdate = () => {
        if (npProgressFill && currentAudio.duration) {
            const progress = (currentAudio.currentTime / currentAudio.duration) * 100;
            npProgressFill.style.width = `${progress}%`;
            const currentTimeEl = document.querySelector('.np-time');
            if (currentTimeEl) currentTimeEl.textContent = formatTime(currentAudio.currentTime);
        }
    };

    element.classList.add('is-playing');
    activeCapsule = element;

    // When the song finishes, automatically move to the next one
    currentAudio.onended = () => {
        if (activeCapsule) activeCapsule.classList.remove('is-playing');
        if (masterPlayBtn) masterPlayBtn.innerHTML = PLAY_ICON;
        if (npProgressFill) npProgressFill.style.width = "0%";
        changeTrack(1);
    };
}

// NEXT / PREVIOUS LOGIC 
// Finds the next song in the album and plays it
function changeTrack(direction) {
    if (!currentSrc) return;
    let currentAlbumId = null;
    let tracks = [];

    // Figure out which album the current song belongs to
    for (const id in albumDatabase) {
        const found = albumDatabase[id].tracks.find(t => t.preview === currentSrc);
        if (found) {
            currentAlbumId = id;
            tracks = albumDatabase[id].tracks;
            break;
        }
    }

    if (!currentAlbumId) return;
    const currentIndex = tracks.findIndex(t => t.preview === currentSrc);
    let newIndex = (currentIndex + direction + tracks.length) % tracks.length;

    const nextTrack = tracks[newIndex];
    const modalCapsules = document.querySelectorAll('.m-track-capsule');
    
    // If the modal is open, use the actual list items, otherwise use fallback data
    const targetCapsule = modalCapsules[newIndex] || {
        querySelector: (selector) => {
            if (selector === '.m-track-name') return { textContent: nextTrack.name };
            if (selector === '.m-track-artist-sub') return { textContent: albumDatabase[currentAlbumId].artist };
            if (selector === '.m-track-mini-cover') return { src: document.getElementById('np-cover').src };
        }
    };

    playSnippet(nextTrack.preview, targetCapsule);
}

// NAVIGATION & UTILITIES
const bentoMasterBtn = document.getElementById('np-master-play');
if (bentoMasterBtn) {
    bentoMasterBtn.addEventListener('click', () => {
        if (!currentAudio.src) return;
        if (currentAudio.paused) {
            currentAudio.play();
            bentoMasterBtn.innerHTML = PAUSE_ICON;
            if (activeCapsule) activeCapsule.classList.add('is-playing');
        } else {
            currentAudio.pause();
            bentoMasterBtn.innerHTML = PLAY_ICON;
            if (activeCapsule) activeCapsule.classList.remove('is-playing');
        }
    });
}

document.getElementById('np-prev')?.addEventListener('click', () => changeTrack(-1));
document.getElementById('np-next')?.addEventListener('click', () => changeTrack(1));

const bentoVolSlider = document.getElementById('np-volume-slider');
if (bentoVolSlider) {
    bentoVolSlider.addEventListener('input', (e) => {
        currentAudio.volume = e.target.value;
    });
}

// Global player control listeners
// Converts seconds (like 75) into readable time (like 1:15)
function formatTime(secs) {
    const mins = Math.floor(secs / 60);
    const s = Math.floor(secs % 60);
    return `${mins}:${s < 10 ? '0' : ''}${s}`;
}

// Clean up and stop everything when the modal is closed
const closeModal = () => {
    modal.classList.remove('active');
    document.body.classList.remove('modal-open');
    
    currentAudio.pause();
    
    if (modalVideo) {
        modalVideo.pause();
        modalVideo.currentTime = 0;
        modalVideo.src = ""; 
    }
};

closeBtn.onclick = closeModal;
window.onclick = (e) => { if (e.target === modal) closeModal(); };

// ARTIST CARD AND MODAL LOGIC
document.addEventListener('DOMContentLoaded', () => {
    const artistData = {
        "beyonce": { 
            name: "Beyoncé", 
            discography: "Beyoncé Giselle Knowles-Carter is a global icon known for her powerful vocals, unmatched stage presence, and cultural influence. She first rose to fame as the lead singer of Destiny’s Child before becoming one of the most successful solo artists of all time. Her music blends R&B, pop, and hip-hop, often exploring themes of empowerment, identity, and love. Beyond music, she is also a businesswoman, actress, and advocate for social justice.", 
            fanStory: "Beyoncé is a standard I constantly look up to. Everything about her—from her voice to her presence—feels intentional and powerful. When I listen to her, it’s not just music; it feels like she is passing her confidence on to me. That is why I love her so deeply. She doesn’t just entertain; she empowers. She reminds people, including me, to take up space, to be proud, and to never shrink ourselves for anyone.", 
            bg: "image/A-bey.png",
            gallery: ["image/b1.png", "image/b2.png", "image/b3.png"] 
        },
        "weeknd": { 
            name: "The Weeknd", 
            discography: "Abel Tesfaye, known as The Weeknd, is a Canadian singer-songwriter famous for his dark, atmospheric sound and haunting vocals. He gained attention through anonymous uploads online before becoming a global superstar. His music often explores themes of love, fame, and self-destruction, blending R&B, pop, and electronic influences.", 
            fanStory: "I’ve been a huge fan of The Weeknd’s because for me he is like MJ in this generation and his music feels like those late nights when everything is quiet but your thoughts are loud. There’s something about his sound that makes emotions feel heavier, yet understood. I also love how creative he is with his albums; every project has a clear connection and story. For me and many other fans, his music is a safe space where heartbreak, loneliness, and self-reflection are allowed to exist without judgment.", 
            bg: "image/A-weeknd.png",
            gallery: ["image/w1.png", "image/w2.png", "image/w3.png"] 
        },
         "rihanna": { 
            name: "Rihanna", 
            discography: "Robyn Rihanna Fenty is a Barbadian singer, entrepreneur, and fashion icon. Rising to fame with Caribbean-inspired pop hits, she quickly became known for constantly reinventing her sound and image. Outside of music, she built a billion-dollar empire with her beauty and fashion brands, making her one of the most influential women in the world.", 
            fanStory: "Rihanna is an OG just like Beyoncé. She has an effortless confidence that feels so real. She doesn’t try to fit into expectations—she creates her own, and that’s something I truly admire. I love how her music was a part of my childhood and remains a banger to this day. I love her not just for her music, but for what she represents: she makes you feel like being yourself is enough. Her influence goes far beyond music.", 
            bg: "image/A-rihanna.png",
            gallery: ["image/r1.png", "image/r2.png", "image/r3.png"] 
        },
         "drake": { 
            name: "Drake", 
            discography: "Aubrey Drake Graham is a Canadian rapper, singer, and songwriter who became one of the most dominant figures in modern music. Starting as an actor, he transitioned into music and redefined hip-hop by blending rap with melody and emotion. His lyrics often focus on relationships, success, and personal struggles.", 
            fanStory: "I didn’t expect to become a Drake fan, but listening to his music feels like the conversations you have with yourself. He says the things people are usually too afraid to admit out loud. That’s why he connects so deeply with me; his songs feel personal, as if he understands your experiences with love, success, and even insecurities. Plus, I really love his singing voice—it truly does something to me.", 
            bg: "image/A-drake.png",
            gallery: ["image/d1.png", "image/d2.png", "image/d3.png"] 
        },
         "taylor": { 
            name: "Taylor Swift", 
            discography: "Taylor Swift is an American singer-songwriter known for her storytelling and ability to reinvent her sound across genres. From country beginnings to global pop dominance and indie-folk explorations, she has built a career on deeply personal lyrics. She is also known for her strong connection with fans and her advocacy for artists’ rights.", 
            fanStory: "Taylor Swift turns feelings into stories you can hold onto. She writes as if she’s letting you read her diary. Every album and every era feels like a chapter, not just of her life, but somehow of mine too. She creates a personal connection that makes people feel seen, like their emotions matter and their stories are worth telling. She is another of my OG favorites since she’s been part of my life since childhood. Her songs 'loml' and 'All Too Well (10 Minute Version)' will always hold a special place in my heart.", 
            bg: "image/A-taylor.png",
            gallery: ["image/t1.png", "image/t2.png", "image/t3.png"] 
        },
         "doja": { 
            name: "Doja Cat", 
            discography: "Doja Cat is an American rapper, singer, and producer known for her versatility, humor, and bold artistic style. She gained viral fame online and quickly proved her staying power with genre-blending hits. Her music mixes pop, rap, R&B, and experimental sounds, often paired with creative visuals and strong internet presence.", 
            fanStory: "Another rap icon I love is Doja Cat. She brings an energy that is creative, chaotic, and completely unapologetic. She refuses to box herself into one identity, which is what makes her stand out. I love her because she gives everyone permission to be free—to be weird, expressive, and different without fear of judgment.", 
            bg: "image/A-doja.png",
            gallery: ["image/dc1.png", "image/dc2.png", "image/dc3.png"] 
        },
         "lana": { 
            name: "Lana Del Rey", 
            discography: "Lana Del Rey is known for her cinematic music style that blends nostalgia, melancholy, and Americana themes. Her songs often explore love, fame, and sadness, creating a dreamy and emotional atmosphere. She has built a unique identity in music with her poetic lyrics and vintage-inspired aesthetic.", 
            fanStory: "Lana’s music feels like emotions you can’t always explain—soft, heavy, and nostalgic all at once. Listening to her is like sitting alone with your own thoughts. For me, she provides comfort in sadness by showing that even the quiet, melancholic parts of life can be beautiful. I just really love the sound of her voice; every time I hear her sing, I instantly feel calm.", 
            bg: "image/A-lana.png",
            gallery: ["image/l1.png", "image/l2.png", "image/l3.png"] 
        },
         "lorde": { 
            name: "Lorde", 
            discography: "Ella Marija Lani Yelich-O’Connor, known as Lorde, is a New Zealand singer-songwriter who gained fame as a teenager. Her music is known for its minimal production, introspective lyrics, and emotional depth. She often writes about youth, identity, and self-discovery.", 
            fanStory: "I’ve recently been loving Lorde. I knew some of her songs before, but when i heard she released her recent project 'Virgin', I’ve tried listening to it and I loved it. After that, I started listening to her much often. Her songs are so catchy to me. She reminds me of Lana in terms of her genre, and I just love her style.", 
            bg: "image/A-lorde.png",
            gallery: ["image/lo1.png", "image/lo2.png", "image/lo3.png"] 
        },
         "bunny": { 
            name: "Bad Bunny", 
            discography: "Bad Bunny, born Benito Antonio Martínez Ocasio, is a Puerto Rican superstar who helped bring Latin trap and reggaeton to global audiences. Known for his unique voice and bold personality, he challenges gender norms and embraces individuality. His music often reflects culture, relationships, and social issues.", 
            fanStory: "Surprisingly, I really like Bad Bunny. After his Super Bowl performance, I realized just how good he actually is. Even though I can’t understand the lyrics, I can't help but dance every time I hear his songs. Bad Bunny represents freedom in its purest form; he breaks rules, challenges norms, and stays true to himself no matter what. His Super Bowl performance was so powerful it actually made me cry—I loved how he stood his ground.", 
            bg: "image/A-bunny.png",
            gallery: ["image/bb1.png", "image/bb2.png", "image/bb3.png"] 
        },
         "chris": { 
            name: "Chris Brown", 
            discography: "Chris Brown is an American singer and performer known for his smooth vocals and strong dance skills. He rose to fame at a young age with chart-topping hits and became a key figure in modern R&B and pop. Despite controversies, he remains influential with a loyal global fanbase.", 
            fanStory: "Chris Brown’s artistry always stands out through his performances. The way he moves, sings, and delivers his music is full of energy and emotion. For me, that consistency and talent are what keep people connected to him. His music is something you can always vibe with and stays with you over time.", 
            bg: "image/A-chris.png",
            gallery: ["image/cb1.png", "image/cb2.png", "image/cb3.png"] 
        },
         "mj": { 
            name: "Michael Jackson", 
            discography: "Michael Jackson, known as the “King of Pop,” was one of the most influential entertainers in history. Starting as a child star, he revolutionized music, dance, and music videos. With groundbreaking albums and iconic performances, he set global standards for pop music and remains a lasting cultural icon.", 
            fanStory: "MJ was a huge part of my childhood. I remember having so many of his CDs and listening to them every day. I even had a hat similar to his so I could dance just like him! My mom used to play his concert videos on her laptop, and I truly enjoyed being his fan. He is timeless; even now, his music and performances feel alive and powerful. He created moments that brought people together, and his influence lives on in how he makes people feel.", 
            bg: "image/A-mj.png",
            gallery: ["image/mj1.png", "image/mj2.png", "image/mj3.png"] 
        },
    };

    const artistModal = document.getElementById('artist-modal');
    const sidebarLinks = document.querySelectorAll('.vertical-menu span');
    const tabContents = document.querySelectorAll('.tab-content');

    // Calculates scrollbar width to prevent "layout shift" when locking body scroll.
    const getScrollbarWidth = () => {
        return window.innerWidth - document.documentElement.clientWidth;
    };

    // TAB SWITCHER
    const switchTab = (tabId) => {

        // Update Sidebar Links
        sidebarLinks.forEach(link => {
            const isMatch = link.getAttribute('data-tab') === tabId;
            link.classList.toggle('active-tab', isMatch);
            link.classList.toggle('inactive', !isMatch);
        });

        // Toggle Content Panes
        tabContents.forEach(tab => {
            tab.classList.toggle('active', tab.id === `${tabId}-tab`);
            if (tab.id === `${tabId}-tab`) tab.scrollTop = 0; // Reset scroll to top on switch
        });
    };

    sidebarLinks.forEach(link => {
        link.addEventListener('click', () => {
            const tabId = link.getAttribute('data-tab');
            if (tabId) switchTab(tabId);
        });
    });

    // OPEN MODAL: Populates content and freezes background scroll
    document.querySelectorAll('.artist-modal-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const card = e.target.closest('.artist-card');
            const id = card ? card.getAttribute('data-artist-id') : null;
            const data = artistData[id];

            if (data) {
                const sbWidth = getScrollbarWidth(); 

                switchTab('discography');

                document.getElementById('modal-artist-name').textContent = data.name;
                document.getElementById('modal-artist-bio').textContent = data.discography;
                document.getElementById('modal-favorite-reason').textContent = data.fanStory;
                document.getElementById('modal-artist-bg').style.backgroundImage = `url('${data.bg}')`;

                const galleryContainer = document.getElementById('modal-gallery');
                galleryContainer.innerHTML = '';
                (data.gallery || []).forEach(src => {
                    const img = document.createElement('img');
                    img.src = src;
                    img.className = 'gallery-img';
                    galleryContainer.appendChild(img);
                });

                // ANTI-STAGGER LOGIC 
                document.body.style.paddingRight = `${sbWidth}px`;
                document.body.style.overflow = 'hidden';
                artistModal.classList.add('active');
            }
        });
    });

    // Close Modal
    const closeModal = () => {
        artistModal.classList.remove('active');

    // Reset Footer Status
    const footerDisplay = document.getElementById('current-track-display');
    if (footerDisplay) {
        footerDisplay.textContent = "Currently Listening: None"; 
    }
        
        // Restore scroll after the transition finishes
        setTimeout(() => { 
            document.body.style.overflow = 'auto'; 
            document.body.style.paddingRight = '0px';
        }, 400); 
    };

    // Event Listeners for Closing
    const closeBtn = document.getElementById('close-artist-modal');
    if (closeBtn) closeBtn.addEventListener('click', closeModal);
    
    artistModal.addEventListener('click', (e) => {
        if (e.target === artistModal) closeModal();
    });
});



// 3D PROFILE HOVER (ABOUT ME)
const card = document.getElementById('profileCard');

if (card) {

    // START HOVER: Add a quick smooth transition as the mouse enters
    card.addEventListener('mouseenter', () => {
        card.style.transition = "transform 0.6s cubic-bezier(0.23, 1, 0.32, 1)";
        setTimeout(() => {
            // Disable transition briefly so the card follows the mouse instantly
            card.style.transition = "none"; 
        }, 100);
    });

    // MOUSE MOVEMENT: Calculate the tilt angle
    card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        
        // Find where the mouse is inside the card
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        
        // Find the dead center of the card
        const centerX = rect.width / 2;
        const centerY = rect.height / 2;
        
        // Tilt the card more the further the mouse is from the center
        const rotateX = (centerY - y) / 20; 
        const rotateY = (x - centerX) / 20;

        card.style.transform = `rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
    });

    // END HOVER: Smoothly snap the card back to its flat position
    card.addEventListener('mouseleave', () => {
        card.style.transition = "transform 0.6s cubic-bezier(0.23, 1, 0.32, 1)";
        card.style.transform = `rotateX(0deg) rotateY(0deg)`;
    });
}

// FOOTER LOGIC: Updates the 'Now Playing' text in the footer
const footerDisplay = document.getElementById('current-track-display');

if (footerDisplay) {
    footerDisplay.textContent = `${trackName} - ${artistName}`;
} else {
    console.error("Footer element 'current-track-display' not found!");
}

// --- LIGHTWEIGHT SMOOTHING ---
document.addEventListener('wheel', (e) => {
    // If we are inside the scrollable tab, let the browser handle it normally
    if (e.target.closest('.tab-content')) return;
}, { passive: true });

// GPU BOOSTER 
// This ensures that as you scroll, the browser doesn't try to re-paint the whole site
const smoothPerformance = () => {
    const cards = document.querySelectorAll('.artist-card, .cinematic-layout');
    cards.forEach(card => {
        card.style.willChange = 'transform, opacity';
    });
};
window.addEventListener('load', smoothPerformance);