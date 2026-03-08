document.addEventListener('DOMContentLoaded', () => {
    const steps = document.querySelectorAll('.form-step');
    const indicators = document.querySelectorAll('.step');
    const nextBtns = document.querySelectorAll('.next-btn');
    const prevBtns = document.querySelectorAll('.prev-btn');
    const form = document.getElementById('insurance-form');
    const resetBtn = document.querySelector('.reset-btn');
    
    const resultsPanel = document.getElementById('results-panel');
    const stepIndicator = document.getElementById('step-indicator');
    const loadingOverlay = document.getElementById('loading-overlay');

    const childrenInput = document.getElementById('children');
    const youngestAgeInput = document.getElementById('youngest-child-age');
    const heightInput = document.getElementById('height');
    const weightInput = document.getElementById('weight');
    const bmiValueDisplay = document.getElementById('bmi-value');
    const bmiBadge = document.getElementById('bmi-display');

    let currentStep = 0;
    let fetchedPlansData = []; // Store the data from the API

    // UI Field Togglers
    childrenInput.addEventListener('input', (e) => {
        if (parseInt(e.target.value) > 0) {
            youngestAgeInput.disabled = false;
            youngestAgeInput.required = true;
        } else {
            youngestAgeInput.disabled = true;
            youngestAgeInput.required = false;
            youngestAgeInput.value = '';
        }
    });

    const calculateBMI = () => {
        const height = parseFloat(heightInput.value) / 100;
        const weight = parseFloat(weightInput.value);
        if (height > 0 && weight > 0) {
            const bmi = weight / (height * height);
            const bmiRounded = bmi.toFixed(1);
            bmiValueDisplay.textContent = bmiRounded;
            if (bmi >= 18.0 && bmi < 27.0) {
                bmiBadge.classList.add('good');
                bmiBadge.innerHTML = `BMI: <span id="bmi-value">${bmiRounded}</span> (割引適用範囲)`;
            } else {
                bmiBadge.classList.remove('good');
                bmiBadge.innerHTML = `BMI: <span id="bmi-value">${bmiRounded}</span>`;
            }
        } else {
            bmiValueDisplay.textContent = '-';
            bmiBadge.classList.remove('good');
        }
    };
    heightInput.addEventListener('input', calculateBMI);
    weightInput.addEventListener('input', calculateBMI);

    const showStep = (stepIndex) => {
        steps[currentStep].classList.remove('active');
        indicators[currentStep].classList.remove('active');
        currentStep = stepIndex;
        steps[currentStep].classList.add('active');
        indicators[currentStep].classList.add('active');
    };

    nextBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const currentInputs = steps[currentStep].querySelectorAll('input[required]');
            let isValid = true;
            currentInputs.forEach(input => {
                if (!input.checkValidity()) {
                    input.reportValidity();
                    isValid = false;
                }
            });
            if (isValid && currentStep < steps.length - 1) {
                showStep(currentStep + 1);
            }
        });
    });

    prevBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            if (currentStep > 0) showStep(currentStep - 1);
        });
    });

    // Option Toggle Logic
    const toggleOption = (planId, optionId, isChecked) => {
        const plan = fetchedPlansData.find(p => p.id === planId);
        if (plan) {
            const option = plan.options.find(o => o.id === optionId || o.name === optionId);
            if (option) {
                option.selected = isChecked;
                // Update total price
                plan.currentPrice = plan.basePrice;
                plan.options.forEach(opt => {
                    if (opt.selected) plan.currentPrice += opt.price;
                });
                // Re-render only the price elements for that plan
                const priceEl = document.getElementById(`price-${plan.id}`);
                const annualEl = document.getElementById(`annual-${plan.id}`);
                if (priceEl) {
                    priceEl.textContent = new Intl.NumberFormat('ja-JP').format(plan.currentPrice);
                }
                if (annualEl) {
                    const annualPrice = plan.currentPrice * 12; // simplified annual calculation
                    annualEl.textContent = `概算年払: ${new Intl.NumberFormat('ja-JP').format(annualPrice)}円`;
                }
            }
        }
    };

    // Render the plans to the DOM
    const renderPlans = (plans) => {
        const container = document.getElementById('recommended-plans-container');
        container.innerHTML = ''; 

        plans.forEach((plan, index) => {
            const isTop = index === 0;
            const formatPrice = new Intl.NumberFormat('ja-JP').format(plan.currentPrice);
            const annualPrice = plan.currentPrice * 12;
            const formatAnnual = new Intl.NumberFormat('ja-JP').format(annualPrice);
            
            // Generate checkboxes for options
            const optionsHtml = plan.options.map((opt, i) => {
                // simple fallback id if scraper didn't provide one
                const optId = opt.id || `opt-${plan.id}-${i}`; 
                return `
                <label class="option-toggle">
                    <input type="checkbox" onchange="window.togglePlanOption('${plan.id}', '${opt.id || opt.name}', this.checked)" ${opt.selected ? 'checked' : ''}>
                    <span class="opt-name">${opt.name}</span>
                    <span class="opt-price">(+${opt.price}円)</span>
                </label>
            `}).join('');

            const cardHtml = `
                <div class="plan-card ${isTop ? 'top-recommendation' : ''}">
                    <div class="plan-info">
                        <div class="plan-heading">
                            <span class="plan-tag" style="color: ${plan.color}; background-color: ${plan.color}15;">${plan.tag}</span>
                            <div class="company-name">${plan.company}</div>
                            <h3 class="plan-name">${plan.name}</h3>
                        </div>
                        <p class="plan-desc">${plan.description}</p>
                        
                        <div class="plan-options-dynamic">
                            <h4>特約の追加（チェックで見積もり可変）</h4>
                            <div class="options-toggles">
                                ${optionsHtml.length > 0 ? optionsHtml : '<span class="no-options">追加可能な特約はありません</span>'}
                            </div>
                        </div>
                    </div>
                    
                    <div class="plan-price-section">
                        <div class="price-label">概算月払保険料</div>
                        <div class="price-amount" id="price-${plan.id}">${formatPrice}</div>
                        <div class="price-unit">円 / 月</div>
                        <div class="price-annual" id="annual-${plan.id}">概算年払: ${formatAnnual}円</div>
                        ${plan.isMock ? '<div class="price-sub" style="color:#ef4444">注意：このプランの金額はAPIモック計算です</div>' : '<div class="price-sub">最新の算出結果です</div>'}
                    </div>
                </div>
            `;
            container.insertAdjacentHTML('beforeend', cardHtml);
        });
    };

    // Attach to window so onclick handlers in HTML string can access it
    window.togglePlanOption = toggleOption;

    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        // UI 切り替え: Loading
        form.classList.add('hidden');
        stepIndicator.classList.add('hidden');
        loadingOverlay.classList.remove('hidden');

        const formData = new FormData(form);
        const data = Object.fromEntries(formData.entries());
        
        // Map data to backend API format
        const payload = {
            dob: data.dob,
            gender: data.gender,
            spouse: data.spouse,
            children: data.children ? parseInt(data.children) : 0,
            income: data.income,
            livingExpenses: data['living-expenses'],
            housing: data.housing,
            savings: data.savings,
            smoke: data.smoke,
            height: data.height,
            weight: data.weight,
            bloodPressure: data.blood_pressure
        };

        try {
            // Fetch real quotes from exactly our Node scraper server
            const response = await fetch('http://localhost:3000/api/get-quotes', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });

            if (!response.ok) throw new Error('API Request Failed');

            const result = await response.json();
            
            if (result.success) {
                fetchedPlansData = result.plans; // Store globally for toggling

                // UI表示の更新
                document.getElementById('target-monthly-amount').textContent = result.calculatedNeeds.monthlyAmount;
                document.getElementById('target-duration').textContent = `${result.calculatedNeeds.durationAge}歳まで`;
                document.getElementById('detail-expense').textContent = `${result.calculatedNeeds.breakdown.expenses} 万円/月`;
                document.getElementById('detail-pension').textContent = `-${result.calculatedNeeds.breakdown.pension} 万円/月`;
                document.getElementById('detail-housing').textContent = `-${result.calculatedNeeds.breakdown.housing} 万円/月`;

                renderPlans(fetchedPlansData);

                // Show Results
                loadingOverlay.classList.add('hidden');
                resultsPanel.classList.remove('hidden');
                indicators[3].classList.add('active'); 
            } else {
                alert('見積もりの取得に失敗しました。');
                loadingOverlay.classList.add('hidden');
                form.classList.remove('hidden');
                stepIndicator.classList.remove('hidden');
            }

        } catch (error) {
            console.error('Network error:', error);
            alert('サーバーサイド（Node.js）に接続できませんでした。サーバーが起動しているか確認してください。');
            loadingOverlay.classList.add('hidden');
            form.classList.remove('hidden');
            stepIndicator.classList.remove('hidden');
        }
    });

    resetBtn.addEventListener('click', () => {
        resultsPanel.classList.add('hidden');
        form.classList.remove('hidden');
        stepIndicator.classList.remove('hidden');
        showStep(0);
    });
});
