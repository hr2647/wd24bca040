document.addEventListener('DOMContentLoaded', () => {

    // --- BMI Calculator Logic ---
    const bmiForm = document.getElementById('bmiForm');
    if (bmiForm) {
        bmiForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const gender = document.getElementById('genderInput').value;
            const age = parseInt(document.getElementById('ageInput').value);
            const weight = parseFloat(document.getElementById('weightInput').value);
            const heightCm = parseFloat(document.getElementById('heightInput').value);
            
            if (isNaN(age) || isNaN(weight) || isNaN(heightCm) || age <= 0 || weight <= 0 || heightCm <= 0) {
                alert("Please enter valid positive numbers for all fields.");
                return;
            }

            const heightM = heightCm / 100;
            const bmi = (weight / (heightM * heightM)).toFixed(1);
            
            let category = '';
            let colorClass = '';

            if (bmi < 18.5) {
                category = 'Underweight';
                colorClass = 'text-warning';
            } else if (bmi >= 18.5 && bmi < 24.9) {
                category = 'Normal weight';
                colorClass = 'text-success';
            } else if (bmi >= 25 && bmi < 29.9) {
                category = 'Overweight';
                colorClass = 'text-warning';
            } else {
                category = 'Obese';
                colorClass = 'text-danger';
            }

            // Advanced metrics
            // Ideal Weight range (using BMI 18.5 to 24.9)
            const minIdeal = (18.5 * heightM * heightM).toFixed(1);
            const maxIdeal = (24.9 * heightM * heightM).toFixed(1);
            
            // Body Fat Percentage Estimation (Deurenberg Equation)
            const genderVal = gender === 'male' ? 1 : 0;
            const bodyFat = ((1.20 * parseFloat(bmi)) + (0.23 * age) - (10.8 * genderVal) - 5.4).toFixed(1);

            const resultBox = document.getElementById('bmiResultBox');
            const resultText = document.getElementById('bmiResultText');
            const bmiValueDisplay = document.getElementById('bmiValueDisplay');
            const bmiIdealDisplay = document.getElementById('bmiIdealDisplay');
            
            // Draw the gauge meter
            drawBMIGauge(parseFloat(bmi));

            // Display the big BMI number and ideal
            bmiValueDisplay.textContent = bmi;
            bmiIdealDisplay.textContent = `Ideal BMI : 23.0`;

            resultText.innerHTML = `
                <div class="mb-2">Category: <strong class="${colorClass} fs-5">${category}</strong></div>
                <div class="text-muted mb-1" style="font-size: 0.95rem;"><i class="bi bi-bullseye"></i> Ideal Weight Range: <strong class="text-dark">${minIdeal} kg - ${maxIdeal} kg</strong></div>
                <div class="text-muted" style="font-size: 0.95rem;"><i class="bi bi-percent"></i> Estimated Body Fat: <strong class="text-dark">${bodyFat}%</strong></div>
            `;
            
            resultBox.classList.remove('d-none');
            resultBox.classList.add('show');
            resultBox.style.backgroundColor = 'var(--white)';
            resultBox.style.border = '2px solid rgba(0, 210, 255, 0.2)';
        });

        // --- BMI Gauge Drawing Function ---
        function drawBMIGauge(bmiValue) {
            const canvas = document.getElementById('bmiGauge');
            if (!canvas) return;
            const ctx = canvas.getContext('2d');
            const W = canvas.width;
            const H = canvas.height;
            const cx = W / 2;
            const cy = H - 30;
            const radius = 155;
            const arcWidth = 32;

            ctx.clearRect(0, 0, W, H);

            // --- Draw the thick gradient arc ---
            const startAngle = Math.PI;
            const endAngle = 2 * Math.PI;
            const segments = 200;
            const arcRange = endAngle - startAngle;

            // Rounded start cap
            const capAngleS = startAngle;
            ctx.beginPath();
            ctx.arc(
                cx + radius * Math.cos(capAngleS),
                cy + radius * Math.sin(capAngleS),
                arcWidth / 2, 0, 2 * Math.PI
            );
            ctx.fillStyle = 'rgb(0, 210, 255)';
            ctx.fill();

            // Rounded end cap
            const capAngleE = endAngle;
            ctx.beginPath();
            ctx.arc(
                cx + radius * Math.cos(capAngleE),
                cy + radius * Math.sin(capAngleE),
                arcWidth / 2, 0, 2 * Math.PI
            );
            ctx.fillStyle = 'rgb(200, 15, 10)';
            ctx.fill();

            for (let i = 0; i < segments; i++) {
                const t = i / segments;
                const a1 = startAngle + t * arcRange;
                const a2 = startAngle + (i + 1.5) / segments * arcRange;

                // Vivid color stops: bright cyan → emerald green → yellow → orange → deep red
                let r, g, b;
                if (t < 0.2) {
                    // Bright cyan to green
                    const p = t / 0.2;
                    r = Math.round(0);
                    g = Math.round(210 + p * (220 - 210));
                    b = Math.round(255 * (1 - p));
                } else if (t < 0.4) {
                    // Green to yellow-green
                    const p = (t - 0.2) / 0.2;
                    r = Math.round(p * 180);
                    g = Math.round(220 - p * 10);
                    b = 0;
                } else if (t < 0.55) {
                    // Yellow-green to yellow
                    const p = (t - 0.4) / 0.15;
                    r = Math.round(180 + p * (240 - 180));
                    g = Math.round(210 - p * (210 - 200));
                    b = 0;
                } else if (t < 0.7) {
                    // Yellow to orange
                    const p = (t - 0.55) / 0.15;
                    r = Math.round(240 + p * (255 - 240));
                    g = Math.round(200 - p * (200 - 130));
                    b = 0;
                } else if (t < 0.85) {
                    // Orange to red-orange
                    const p = (t - 0.7) / 0.15;
                    r = Math.round(255 - p * 25);
                    g = Math.round(130 - p * 80);
                    b = Math.round(p * 10);
                } else {
                    // Red-orange to deep red
                    const p = (t - 0.85) / 0.15;
                    r = Math.round(230 - p * 30);
                    g = Math.round(50 - p * 35);
                    b = Math.round(10);
                }

                ctx.beginPath();
                ctx.arc(cx, cy, radius, a1, a2);
                ctx.strokeStyle = `rgb(${r}, ${g}, ${b})`;
                ctx.lineWidth = arcWidth;
                ctx.lineCap = 'butt';
                ctx.stroke();
            }

            // --- Draw scale labels (white, bold, large) ---
            const labels = [10, 15, 20, 25, 30, 35];
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';

            labels.forEach(label => {
                const t = (label - 10) / 25;
                const angle = startAngle + t * arcRange;
                const labelRadius = radius + arcWidth / 2 + 20;
                const lx = cx + labelRadius * Math.cos(angle);
                const ly = cy + labelRadius * Math.sin(angle);

                // Shadow for depth
                ctx.save();
                ctx.shadowColor = 'rgba(0,0,0,0.3)';
                ctx.shadowBlur = 4;
                ctx.fillStyle = '#333';
                ctx.font = 'bold 17px Inter, Arial, sans-serif';
                ctx.fillText(label, lx, ly);
                ctx.restore();
            });

            // --- Draw tapered metallic needle ---
            const clampedBMI = Math.max(10, Math.min(35, bmiValue));
            const needleT = (clampedBMI - 10) / 25;
            const needleAngle = startAngle + needleT * arcRange;
            const needleLen = radius - 18;

            // Needle body (tapered shape)
            const tipX = cx + needleLen * Math.cos(needleAngle);
            const tipY = cy + needleLen * Math.sin(needleAngle);

            // Perpendicular angle for width at base
            const perpAngle = needleAngle + Math.PI / 2;
            const baseHalfWidth = 6;
            const tipHalfWidth = 1.5;

            const baseX1 = cx + baseHalfWidth * Math.cos(perpAngle);
            const baseY1 = cy + baseHalfWidth * Math.sin(perpAngle);
            const baseX2 = cx - baseHalfWidth * Math.cos(perpAngle);
            const baseY2 = cy - baseHalfWidth * Math.sin(perpAngle);
            const tipX1 = tipX + tipHalfWidth * Math.cos(perpAngle);
            const tipY1 = tipY + tipHalfWidth * Math.sin(perpAngle);
            const tipX2 = tipX - tipHalfWidth * Math.cos(perpAngle);
            const tipY2 = tipY - tipHalfWidth * Math.sin(perpAngle);

            // Needle shadow
            ctx.save();
            ctx.shadowColor = 'rgba(0,0,0,0.35)';
            ctx.shadowBlur = 10;
            ctx.shadowOffsetX = 2;
            ctx.shadowOffsetY = 4;

            // Metallic gradient on needle
            const needleGrad = ctx.createLinearGradient(baseX1, baseY1, tipX2, tipY2);
            needleGrad.addColorStop(0, '#e0e0e0');
            needleGrad.addColorStop(0.4, '#f5f5f5');
            needleGrad.addColorStop(0.6, '#c8c8c8');
            needleGrad.addColorStop(1, '#999');

            ctx.beginPath();
            ctx.moveTo(baseX1, baseY1);
            ctx.lineTo(tipX1, tipY1);
            ctx.lineTo(tipX2, tipY2);
            ctx.lineTo(baseX2, baseY2);
            ctx.closePath();
            ctx.fillStyle = needleGrad;
            ctx.fill();
            ctx.restore();

            // Needle edge line for definition
            ctx.beginPath();
            ctx.moveTo(baseX1, baseY1);
            ctx.lineTo(tipX1, tipY1);
            ctx.lineTo(tipX2, tipY2);
            ctx.lineTo(baseX2, baseY2);
            ctx.closePath();
            ctx.strokeStyle = 'rgba(150,150,150,0.5)';
            ctx.lineWidth = 0.5;
            ctx.stroke();

            // --- Center pivot dot ---
            // Outer ring
            ctx.beginPath();
            ctx.arc(cx, cy, 10, 0, 2 * Math.PI);
            ctx.fillStyle = '#444';
            ctx.fill();
            // Inner highlight
            ctx.beginPath();
            ctx.arc(cx, cy, 6, 0, 2 * Math.PI);
            const dotGrad = ctx.createRadialGradient(cx - 1, cy - 1, 1, cx, cy, 6);
            dotGrad.addColorStop(0, '#bbb');
            dotGrad.addColorStop(1, '#555');
            ctx.fillStyle = dotGrad;
            ctx.fill();
        }
    }

    // --- Contact Form Logic ---
    const contactForm = document.getElementById('contactForm');
    if (contactForm) {
        contactForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            // Basic Validation Check handled by HTML5 required attribute, but we can do extra here
            const name = document.getElementById('name').value.trim();
            const email = document.getElementById('email').value.trim();
            const message = document.getElementById('message').value.trim();

            if(name && email && message) {
                const alertBox = document.getElementById('contactAlert');
                alertBox.classList.remove('d-none');
                contactForm.reset();
                
                // Hide alert after 5 seconds
                setTimeout(() => {
                    alertBox.classList.add('d-none');
                }, 5000);
            }
        });
    }

    // --- Workouts Search/Filter/Sort Logic ---
    const workoutsContainer = document.getElementById('workoutsContainer');
    if (workoutsContainer) {
        // Workout Data Array
        const workouts = [
            { id: 1, title: 'Full Body HIIT', category: 'Cardio', difficulty: 'Intermediate', duration: 30, image: 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=800&q=80' },
            { id: 2, title: 'Powerlifting Basics', category: 'Strength', difficulty: 'Advanced', duration: 60, image: 'images/powerlifting_basics.png' },
            { id: 3, title: 'Morning Vinyasa Flow', category: 'Yoga', difficulty: 'Beginner', duration: 20, image: 'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?auto=format&fit=crop&w=800&q=80' },
            { id: 4, title: 'Core Crusher', category: 'Strength', difficulty: 'Intermediate', duration: 15, image: 'https://images.unsplash.com/photo-1541534741688-6078c6bfb5c5?auto=format&fit=crop&w=800&q=80' },
            { id: 5, title: 'Endurance Cycling', category: 'Cardio', difficulty: 'Advanced', duration: 45, image: 'images/endurance_cycling.png' },
            { id: 6, title: 'Restorative Yoga', category: 'Yoga', difficulty: 'Beginner', duration: 40, image: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=800&q=80' }
        ];

        let currentWorkouts = [...workouts];

        const renderWorkouts = (data) => {
            workoutsContainer.innerHTML = '';
            if (data.length === 0) {
                workoutsContainer.innerHTML = '<div class="col-12 text-center text-muted"><p>No workouts found.</p></div>';
                return;
            }
            
            data.forEach(workout => {
                let badgeClass = 'bg-primary';
                if(workout.difficulty === 'Beginner') badgeClass = 'bg-success';
                else if(workout.difficulty === 'Advanced') badgeClass = 'bg-danger';

                const cardHTML = `
                    <div class="col-md-4 mb-4">
                        <div class="card custom-card">
                            <img src="${workout.image}" class="card-img-top" alt="${workout.title}">
                            <div class="card-body">
                                <span class="badge-category">${workout.category}</span>
                                <h5 class="card-title font-weight-bold">${workout.title}</h5>
                                <p class="card-text text-muted mb-2"><i class="bi bi-clock"></i> ${workout.duration} mins</p>
                                <span class="badge ${badgeClass} mb-3">${workout.difficulty}</span>
                                <a href="workout-details.html" class="btn btn-outline-dark d-block w-100 rounded-pill">View Details</a>
                            </div>
                        </div>
                    </div>
                `;
                workoutsContainer.innerHTML += cardHTML;
            });
        };

        // Initial Render
        renderWorkouts(currentWorkouts);

        // Search feature
        const searchInput = document.getElementById('searchWorkout');
        if(searchInput) {
            searchInput.addEventListener('input', (e) => {
                const query = e.target.value.toLowerCase();
                filterAndSort(query);
            });
        }

        // Filter feature
        const categoryFilter = document.getElementById('categoryFilter');
        if(categoryFilter) {
            categoryFilter.addEventListener('change', () => {
                filterAndSort(searchInput ? searchInput.value.toLowerCase() : '');
            });
        }

        // Sort feature
        const sortFilter = document.getElementById('sortFilter');
        if(sortFilter) {
            sortFilter.addEventListener('change', () => {
                filterAndSort(searchInput ? searchInput.value.toLowerCase() : '');
            });
        }

        const filterAndSort = (searchQuery) => {
            const categoryMatch = categoryFilter.value;
            const sortVal = sortFilter.value;

            // Filter
            let filtered = workouts.filter(w => {
                const matchesSearch = w.title.toLowerCase().includes(searchQuery);
                const matchesCategory = categoryMatch === 'All' ? true : w.category === categoryMatch;
                return matchesSearch && matchesCategory;
            });

            // Sort
            if (sortVal === 'durationAsc') {
                filtered.sort((a, b) => a.duration - b.duration);
            } else if (sortVal === 'durationDesc') {
                filtered.sort((a, b) => b.duration - a.duration);
            } else if (sortVal === 'difficultyAsc') {
                const order = { 'Beginner': 1, 'Intermediate': 2, 'Advanced': 3 };
                filtered.sort((a, b) => order[a.difficulty] - order[b.difficulty]);
            }

            renderWorkouts(filtered);
        };
    }
});
