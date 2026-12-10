import { initializeDetailedForms, syncDetailedForms, readDetailedRows, readBusinessDetails } from './detail-forms.js';
import { runTaxComparison } from './engine.js';
    import { getTaxRules } from './rules/index.js';
    import { computePresumptiveProfit } from './presumptive.js';
    import { AUTHOR, authorDisplayName } from './author.js';
    import { getStatutoryAge } from './tax-slabs.js';
    import { initializeFieldHelp } from './field-help.js';
    import { initializeCurrencyFields, parseCurrency } from './currency-input.js';

    document.querySelector('meta[name="author"]').content = authorDisplayName();
    document.getElementById('authorCredit').textContent = AUTHOR.credit;
    document.getElementById('authorName').textContent = authorDisplayName();
    document.getElementById('authorLinkedin').href = AUTHOR.linkedin;
    document.getElementById('professionalContact').href = AUTHOR.linkedin;
    document.getElementById('authorFooter').dataset.provenance = AUTHOR.provenance;
    document.getElementById('reportProvenance').textContent = 'Build ' + AUTHOR.version + ' · Origin ' + AUTHOR.provenance;
    const themeToggle = document.getElementById('themeToggle');
    const systemTheme = matchMedia('(prefers-color-scheme: dark)');
    let explicitTheme = null;
    try { const saved = localStorage.getItem('tax-ui-theme'); if (saved === 'light' || saved === 'dark') explicitTheme = saved; } catch {}
    function applyTheme() {
      const dark = explicitTheme ? explicitTheme === 'dark' : systemTheme.matches;
      document.documentElement.dataset.theme = dark ? 'dark' : 'light';
      themeToggle.setAttribute('aria-checked', String(dark));
    }
    applyTheme();
    themeToggle.addEventListener('click', () => {
      explicitTheme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
      try { localStorage.setItem('tax-ui-theme', explicitTheme); } catch {}
      applyTheme();
    });
    systemTheme.addEventListener('change', applyTheme);
    document.getElementById('printReport').addEventListener('click', () => {
      render();
      if (!document.getElementById('printReport').disabled) window.print();
    });

    const fmt = (n) => (n === '' || n === null || n === undefined)
      ? ''
      : Math.round(n).toLocaleString('en-IN');
    const num = (id) => {
      const el = document.getElementById(id);
      if (el.validity.badInput) throw new RangeError('Invalid numeric input: ' + id);
      if (el.value === '') return 0;
      const n = el.dataset.currency === 'true' ? parseCurrency(el.value) : Number(el.value);
      if (!Number.isFinite(n) || (n < 0 && !['netProfit','netProfitNew','stcg196','ltcg198','ltcg197Other','otherStcg'].includes(id)) || Math.abs(n) > Number.MAX_SAFE_INTEGER) throw new RangeError('Invalid or unsupported amount: ' + id);
      return n;
    };
    const chk = (id) => document.getElementById(id).checked;

    let currentStep = 1;
    const dobField = document.getElementById('dob');
    const todayParts = new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Kolkata',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date());
    const datePart = t => todayParts.find(p=>p.type===t).value;
    dobField.max = datePart('year')+'-'+datePart('month')+'-'+datePart('day');
    let profileAttempted = false;
    function setFieldError(id,message) {
      const field=document.getElementById(id);
      let box=document.getElementById(id+'Error');
      if(!box) {
        box=document.createElement('p'); box.className='field-error'; box.id=id+'Error'; box.hidden=true;
        field.insertAdjacentElement('afterend',box);
        field.setAttribute('aria-describedby',[field.getAttribute('aria-describedby'),box.id].filter(Boolean).join(' '));
      }
      box.textContent=message; box.hidden=!message;
      if(message) field.setAttribute('aria-invalid','true'); else field.removeAttribute('aria-invalid');
    }
    function profileErrors() {
      const errors=[];
      const name=document.getElementById('taxpayerName');
      if(name.value.trim().length>100) errors.push(['taxpayerName','Use no more than 100 characters.']);
      const status=document.getElementById('residentialStatus').value;
      if(!['resident','rnor','non-resident'].includes(status)) errors.push(['residentialStatus','Choose your residential status.']);
      const dob=dobField.value;
      const parsed=new Date(dob+'T00:00:00Z');
      if(!dob || !Number.isFinite(parsed.getTime()) || parsed.toISOString().slice(0,10)!==dob) errors.push(['dob','Enter a valid date of birth.']);
      else if(dob>dobField.max) errors.push(['dob','Date of birth cannot be in the future.']);
      else if(getStatutoryAge(dob)>125) errors.push(['dob','Check the date of birth; the supported age range is 0–125.']);
      return errors;
    }
    function validateProfile(show=false) {
      const errors=profileErrors();
      if(show) {
        profileAttempted=true;
        for(const id of ['taxpayerName','residentialStatus','dob']) setFieldError(id,errors.find(x=>x[0]===id)?.[1]||'');
        const summary=document.getElementById('profileError'); summary.textContent=errors.length?'Please correct the highlighted taxpayer details before continuing.':''; summary.hidden=!errors.length;
      }
      return errors;
    }
    function showStep(stepNum) {
      currentStep = Number(stepNum);
      document.querySelectorAll('.step-view').forEach(el => {
        el.classList.toggle('active', el.id === `step${currentStep}`);
      });
      document.querySelectorAll('.step-tab').forEach(btn => {
        const s = Number(btn.dataset.step);
        btn.classList.toggle('active', s === currentStep);
        if(s === currentStep) btn.setAttribute('aria-current','step'); else btn.removeAttribute('aria-current');
        btn.classList.toggle('completed', s < currentStep);
      });
      render();
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
    function goToStep(stepNum) {
      const target=Number(stepNum);
      if(target>1) {
        const errors=validateProfile(true);
        if(errors.length) { showStep(1); document.getElementById(errors[0][0]).focus(); return; }
      }
      if(target===3) {
        render();
        if(document.getElementById('printReport').disabled) {
          showStep(2);
          const summary=document.getElementById('incomeError');
          summary.textContent=document.getElementById('computationError').textContent||'Review your income details.';
          summary.hidden=false; summary.tabIndex=-1; summary.focus();
          return;
        }
      }
      showStep(target);
    }

    function computeEffectivePgbpProfit() {
      if (!chk('pgbpEnabled')) return 0;
      const mode = document.getElementById('pgbpMode').value;
      if (mode === 'normal') return chk('businessDetailed') ? 0 : num('netProfit');
      return computePresumptiveProfit(presumptiveInputs(mode), document.getElementById('residentialStatus').value !== 'non-resident', getTaxRules());
    }

    function presumptiveInputs(mode) {
      const common = {mode, eligible:chk('presumptiveEligible'), actualProfit:num('actualProfit'),claimLower:chk('claimLower')};
      if (mode === '44ad') return {...common,turnover:num('cashTurnover'),qualifyingDigital:num('digitalTurnover'),cashReceipts:num('adCashReceipts')};
      if (mode === '44ada') return {...common,turnover:num('profReceipts'),cashReceipts:num('adaCashReceipts')};
      if (mode === '44ae') return {...common,maxVehicles:num('maxVehicles'),lightVehicleMonths:num('lightVehicleMonths'),heavyVehicleTonMonths:num('heavyVehicleTonMonths')};
      return common;
    }

    function computeDueDateInfo() {
      const selected = document.getElementById('filingCategory').value;
      const key = selected === 'auto' ? (chk('pgbpEnabled') ? 'business' : 'ordinary') : selected;
      const dueStr = getTaxRules().dueDates[key];
      const dueDateObj = new Date(dueStr+'T00:00:00+05:30');
      const displayDate = dueDateObj.toLocaleDateString('en-GB',{timeZone:'Asia/Kolkata',day:'numeric',month:'long',year:'numeric'});
      const todayStr = new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Kolkata',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
      const parts = new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Kolkata',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date());
      const v = type => parts.find(p=>p.type===type).value;
      const today = Date.parse(v('year')+'-'+v('month')+'-'+v('day')+'T00:00:00+05:30');
      return {displayDate,reason:'Original statutory date under Section 263(1)(c); verify filing category and any CBDT extension.',diffDays:Math.round((dueDateObj-today)/86400000)};
    }

    function toggleVisibility() {
      const salOn = chk('salEnabled');
      const pgbpOn = chk('pgbpEnabled');

      // Step 1 conditional fields
      document.getElementById('empTypeWrap').classList.toggle('hidden', !salOn);
      document.getElementById('pgbpModeWrap').classList.toggle('hidden', !pgbpOn);


      // Step 2 panels based on Step 1 selections
      document.getElementById('salPanel').classList.toggle('hidden', !salOn);
      document.getElementById('hraPanel').classList.toggle('hidden', !salOn);
      document.getElementById('hpPanel').classList.toggle('hidden', !chk('hpEnabled'));
      document.getElementById('pgbpPanel').classList.toggle('hidden', !pgbpOn);
      document.getElementById('cgPanel').classList.toggle('hidden', !chk('cgEnabled'));
      document.getElementById('osPanel').classList.toggle('hidden', !chk('osEnabled'));
      document.getElementById('specialIncomePanel').classList.toggle('hidden', !chk('osEnabled'));

      // Govt entertainment allowance toggle
      const isGovt = document.getElementById('employerType').value === 'govt';
      document.getElementById('salModeTag').textContent = isGovt ? 'Central / State Govt' : 'Private / Other';

      // House Property toggle
      const hpType = document.getElementById('hpType').value;
      const isSelf = hpType === 'self';
      document.getElementById('hpMultipleFields').classList.toggle('hidden',hpType!=='multiple');
      document.getElementById('hpInterestLabel').textContent = hpType==='multiple' ? 'Aggregate eligible let-out interest (₹)' : 'Interest on Borrowed Capital u/s 22 (₹)';
      document.getElementById('hpCapWrap').classList.toggle('hidden', !isSelf);
      document.getElementById('hpRentWrap').classList.toggle('hidden', isSelf);

      // PGBP Scheme input switch
      const pgbpMode = document.getElementById('pgbpMode').value;
      document.getElementById('pgbpNormalInputs').classList.toggle('hidden', pgbpMode !== 'normal');
      document.getElementById('pgbp44adInputs').classList.toggle('hidden', pgbpMode !== '44ad');
      document.getElementById('pgbp44adaInputs').classList.toggle('hidden', pgbpMode !== '44ada');
      document.getElementById('pgbp44aeInputs').classList.toggle('hidden', pgbpMode !== '44ae');
      document.getElementById('presumptiveConfirm').classList.toggle('hidden', pgbpMode === 'normal');

      const schemeNames = {
        normal: 'Normal Business / Books',
        '44ad': 'Sec 58 Presumptive Business (old 44AD)',
        '44ada': 'Sec 58 Presumptive Profession (old 44ADA)',
        '44ae': 'Sec 58 Goods Carriage (old 44AE)'
      };
      document.getElementById('pgbpSchemeTag').textContent = schemeNames[pgbpMode];
      syncDetailedForms();
    }

    function gatherInputs() {
      const effectiveProfit = computeEffectivePgbpProfit();
      return {
        residentialStatus: document.getElementById('residentialStatus').value,
        dob: document.getElementById('dob').value,
        salary: {
          enabled: chk('salEnabled'),
          gross: num('salGross'),
          employerType: document.getElementById('employerType').value,
          npsEligibleSalary: num('npsEligibleSalary'),
          employerNps: num('employerNps'),
          professionalTax: num('profTax'),
          oldRegimeExemption: num('oldRegimeExemption'),
          hraPeriods: (num('hraReceived')>0 || num('hraRent')>0) ? [{salary:num('hraSalary'),hra:num('hraReceived'),rent:num('hraRent'),city:document.getElementById('hraCity').value,eligible:chk('hraEligible')}] : []
        },
        auditRequired: document.getElementById('filingCategory').value==='audit' || (chk('pgbpEnabled') && !chk('businessNonAudit')),
        transferPricing: document.getElementById('filingCategory').value==='transferPricing',
        houseProperty: chk('hpEnabled') && chk('hpDetailed') ? {enabled:true,type:'detailed',properties:readDetailedRows('hpDetails')} : {
          enabled: chk('hpEnabled'),
          type: document.getElementById('hpType').value,
          selfOccupiedCap: num('selfOccupiedCap'),
          netAnnualRent: num('netAnnualRent'),
          interest: num('hpInterest'),
          ...(document.getElementById('hpType').value === 'multiple' ? {selfOccupiedCount:num('selfOccupiedCount'),selfEligibleInterest:num('selfEligibleInterest'),multipleVerified:chk('multipleVerified')} : {})
        },
        pgbp: chk('pgbpEnabled') && document.getElementById('pgbpMode').value==='normal' && chk('businessDetailed') ? {enabled:true,mode:'normal',details:readBusinessDetails()} : {
          enabled: chk('pgbpEnabled'),
          netProfit: effectiveProfit,
          ...(document.getElementById('pgbpMode').value === 'normal' ? {mode:'normal',netProfitNew:document.getElementById('netProfitNew').value === '' ? effectiveProfit : num('netProfitNew')} : presumptiveInputs(document.getElementById('pgbpMode').value))
        },
        capitalGains: chk('cgEnabled') && chk('cgDetailed') ? {enabled:true,transactions:readDetailedRows('cgDetails')} : {
          enabled: chk('cgEnabled'),
          stcg196: num('stcg196'),
          ltcg198: num('ltcg198'),
          ltcg197Other: num('ltcg197Other'),
          otherStcg: num('otherStcg'),
          ltcg197PropUnindexed: num('ltcg197PropUnindexed'),
          ltcg197PropIndexed: document.getElementById('ltcg197PropIndexed').value === '' ? null : num('ltcg197PropIndexed')
        },
        otherSources: {
          enabled: chk('osEnabled'),
          savingsInterest: num('savingsInterest'),
          fdInterest: num('fdInterest'),
          dividend: num('dividend'),
          other: num('otherOs'),
          familyPension: num('familyPension'),
          nonExemptMoneyGifts:num('nonExemptMoneyGifts'),verifiedPropertyGiftIncome:num('verifiedPropertyGiftIncome'),enhancedCompInterest:num('enhancedCompInterest'),otherDetailsVerified:chk('otherDetailsVerified'),
          lotteryWinnings:num('lotteryWinnings'),onlineGamingNetWinnings:num('onlineGamingNetWinnings'),vdaTaxableGain:num('vdaTaxableGain'),specialIncomeVerified:chk('specialIncomeVerified')
        },
        unsupportedScenario: chk('unsupportedScenario'),
        broughtForward: (()=> {
          const out = Object.fromEntries(['old','new'].map(r=>[r,{eligible:chk('bf_'+r+'_eligible'),...Object.fromEntries(['house','business','shortCapital','longCapital'].map(k=>[k,num('bf_'+r+'_'+k)]))}]));
          return Object.values(out).some(x=>Object.entries(x).some(([k,v])=>k!=='eligible'&&v>0)) ? out : undefined;
        })(),
        deductions: {
          sec123: num('sec123'),
          sec124_3: num('sec124_3'),
          sec126Self: num('sec126Self'),
          sec126SelfMedExp: num('sec126SelfMedExp'),
          sec126SelfPreventive:num('sec126SelfPreventive'),
          selfUninsuredVerified:chk('selfUninsuredVerified'),
          sec126Parents: num('sec126Parents'),
          sec126ParentsMedExp: num('sec126ParentsMedExp'),
          sec126ParentsPreventive:num('sec126ParentsPreventive'),
          parentsUninsuredVerified:chk('parentsUninsuredVerified'),
          spouseSenior: chk('spouseSenior'),
          parentsSenior: chk('parentsSenior'),
          sec129: num('sec129'),
          sec133: num('sec133'),
          sec125_2: num('sec125_2'),
          agniveerVerified:chk('agniveerVerified'),
          sec146: chk('pgbpEnabled')?num('sec146'):0,
          sec146Verified:chk('sec146Verified'),
          otherCh8: num('otherCh8')
        }
      };
    }

    function render() {
      try {
        toggleVisibility();
        const dueInfo = computeDueDateInfo();
        document.getElementById('dueDateText').textContent = `Original ITR Due Date (Sec 263(1)(c)): ${dueInfo.displayDate}`;
        document.getElementById('dueDateReason').textContent = dueInfo.reason;
        document.getElementById('daysToDueBadge').textContent = dueInfo.diffDays>=0 ? `${dueInfo.diffDays} days remaining` : `${Math.abs(dueInfo.diffDays)} days past due`;
        const errors=validateProfile(profileAttempted);
        const statusLabels={resident:'Resident (ROR)',rnor:'Resident (RNOR)','non-resident':'Non-Resident'};
        document.getElementById('computedAgeBadge').textContent = errors.some(x=>x[0]==='dob') ? 'Enter valid date of birth' : `Statutory age: ${getStatutoryAge(dobField.value)} yrs${statusLabels[document.getElementById('residentialStatus').value]?' ('+statusLabels[document.getElementById('residentialStatus').value]+')':''}`;
        if(errors.length) throw new RangeError(errors[0][1]);
        renderComputation();
        document.getElementById('computationError').textContent = '';
        document.getElementById('incomeError').hidden = true;
        document.getElementById('printReport').disabled = false;
        document.getElementById('verdictBanner').classList.remove('is-invalid');
        document.body.dataset.computationValid='true';
      } catch (error) {
        document.getElementById('computationError').textContent = error.message || 'Computation unavailable.';
        document.getElementById('verdictTitle').textContent = 'Computation unavailable';
        document.getElementById('verdictSubtitle').textContent = error.message || 'Review the inputs.';
        document.getElementById('compBody').textContent = '';
        document.getElementById('pdfAssesseeHeader').textContent = '';
        document.getElementById('printReport').disabled = true;
        document.getElementById('taxSummary').classList.add('hidden');
        document.getElementById('verdictBanner').classList.add('is-invalid');
        for(const regime of ['old','new']) { document.getElementById(regime+'TaxValue').textContent='—'; document.getElementById(regime+'TaxTag').textContent=''; document.getElementById(regime+'TaxBar').style.width='0%'; document.getElementById(regime+'TaxTile').classList.remove('is-lower'); }
        document.body.dataset.computationValid='false';
        if(!document.getElementById('incomeError').hidden) document.getElementById('incomeError').textContent=error.message||'Review your income details.';
        document.getElementById('carryForwardNote').classList.add('hidden');
      }
    }

    function renderComputation() {
      toggleVisibility();
      const effectiveProfit = computeEffectivePgbpProfit();
      document.getElementById('computedPgbpBadge').textContent = `Taxable PGBP Income (old or presumptive): ₹${fmt(effectiveProfit)}`;

      const dueInfo = computeDueDateInfo();
      document.getElementById('dueDateText').textContent = `Original ITR Due Date (Sec 263(1)(c)): ${dueInfo.displayDate}`;
      document.getElementById('dueDateReason').textContent = dueInfo.reason;
      document.getElementById('daysToDueBadge').textContent = dueInfo.diffDays >= 0
        ? `${dueInfo.diffDays} days remaining`
        : `${Math.abs(dueInfo.diffDays)} days past due`;

      const res = runTaxComparison(gatherInputs());
      document.getElementById('taxSummary').classList.remove('hidden');
      const maximumTax = Math.max(res.old.finalTax,res.new.finalTax,1);
      for(const regime of ['old','new']) {
        const value=res[regime].finalTax;
        const lower=res.comparison.recommendedRegime===regime;
        document.getElementById(regime+'TaxTile').classList.toggle('is-lower',lower);
        document.getElementById(regime+'TaxValue').textContent='₹'+fmt(value);
        document.getElementById(regime+'TaxTag').textContent=lower?'Lower tax':'';
        document.getElementById(regime+'TaxBar').style.width=(100*value/maximumTax)+'%';
      }

      const statusLabel={resident:'Resident and ordinarily resident (ROR)',rnor:'Resident but not ordinarily resident (RNOR)','non-resident':'Non-Resident'}[document.getElementById('residentialStatus').value];

      const assesseeName = document.getElementById('taxpayerName').value.trim() || 'Individual Taxpayer';
      document.getElementById('pdfAssesseeHeader').innerHTML = `
        <div><strong>Assessee:</strong> <span id="pdfAssesseeName"></span></div>
        <div><strong>Status &amp; Age:</strong> ${statusLabel} (${res.meta.age} yrs)</div>
        <div><strong>Due Date u/s 263(1)(c):</strong> ${dueInfo.displayDate}</div>
      `;

      document.getElementById('pdfAssesseeName').textContent = assesseeName;

      const titleEl = document.getElementById('verdictTitle');
      const subEl = document.getElementById('verdictSubtitle');
      const { recommendedRegime, netSavings, additionalDeductionNeeded, breakevenPossible } = res.comparison;

      if (recommendedRegime === 'new') {
        titleEl.textContent = `New Regime (Section 202) calculated tax lower by ₹${fmt(netSavings)}`;
        if (breakevenPossible === null) {
          subEl.textContent = 'Additional deduction breakeven is not verified for this income mix.';
        } else if (breakevenPossible && additionalDeductionNeeded > 0) {
          subEl.textContent = `Mathematical estimate only: ₹${fmt(additionalDeductionNeeded)} of additional eligible Old Regime deductions. Actual eligibility must be verified.`;
        } else {
          subEl.textContent = `New Regime remains lower even if 100% of remaining normal income is deducted under Old Regime.`;
        }
      } else if (recommendedRegime === 'old') {
        titleEl.textContent = `Old Regime calculated tax lower by ₹${fmt(netSavings)}`;
        subEl.textContent = `Your claimed exemptions and Chapter VIII deductions outweigh the lower Section 202 slab rates.`;
      } else {
        titleEl.textContent = `Both Regimes Result in Identical Tax (₹${fmt(res.new.finalTax)})`;
        subEl.textContent = `Zero tax difference between Old Regime and New Regime (Section 202).`;
      }

      if (chk('pgbpEnabled')) subEl.textContent += ' Section 202 regime-selection eligibility and filing deadlines must be verified separately.';
      const cgAmt = chk('cgEnabled')
        ? (num('stcg196') + num('ltcg198') + num('ltcg197Other') + num('otherStcg') + num('ltcg197PropUnindexed'))
        : 0;
      const osAmt = chk('osEnabled')
        ? (num('savingsInterest') + num('fdInterest') + num('dividend') + num('otherOs'))
        : 0;

      const rows = [];
      const addRow = (label, oldVal, newVal, cls = '') => {
        rows.push(`<tr class="${cls}"><td>${label}</td><td>${fmt(oldVal)}</td><td>${fmt(newVal)}</td></tr>`);
      };

      addRow('A. Computation of Gross Total Income', '', '', 'section-row');
      const oldHeads=res.old.headBreakdown, newHeads=res.new.headBreakdown;
      addRow('1. Net Income from Salaries', oldHeads.salary,newHeads.salary);
      addRow('2. House Property (after applicable loss adjustment)',oldHeads.houseProperty,newHeads.houseProperty);
      addRow('3. Business / Profession (after applicable losses)',oldHeads.business,newHeads.business);
      addRow('4. Capital Gains (after eligible capital and business loss adjustment)',oldHeads.capitalGains,newHeads.capitalGains);
      addRow('5. Other Sources (after applicable deductions and loss adjustment)',oldHeads.otherSources,newHeads.otherSources);
      
      if(oldHeads.specialIncome||newHeads.specialIncome) addRow('Section 194 special-rate income (separate classification)',oldHeads.specialIncome,newHeads.specialIncome);
      const gtiOld = res.old.grossTotalIncome;
      const gtiNew = res.new.grossTotalIncome;
      addRow('Gross Total Income (GTI after loss set-off)', gtiOld, gtiNew, 'total-row');

      addRow('B. Chapter VIII Deductions (Sec 122–154)', '', '', 'section-row');
      if (res.deductions.items.length === 0) {
        addRow('No Chapter VIII deductions claimed', 0, 0, 'sub-row');
      } else {
        for (const item of res.deductions.items) {
          addRow(item.label + ' (before aggregate cap)', item.old, item.nw, 'sub-row');
        }
      }
      addRow('Total Allowable Deductions (Normal Income Cap)', res.old.allowedCh8, res.new.allowedCh8, 'total-row');
      addRow('Total Taxable Income (Rounded u/s 516)', res.old.totalIncome, res.new.totalIncome, 'total-row');

      addRow('C. Tax Computation', '', '', 'section-row');
      addRow('Tax on Normal Income (Progressive Slabs)', res.old.normalTax, res.new.normalTax);
      if(res.old.specialTax30||res.new.specialTax30) addRow('Tax on Section 194 special-rate income',res.old.specialTax30,res.new.specialTax30);
      addRow('Tax on Special-Rate Capital Gains (before indexation relief)', res.old.cgResult.totalSpecialCgTax + res.old.cgResult.grandfatheringRelief, res.new.cgResult.totalSpecialCgTax + res.new.cgResult.grandfatheringRelief);
      if (res.old.cgResult.grandfatheringRelief > 0 || res.new.cgResult.grandfatheringRelief > 0) {
        addRow('Sec 197(3) Pre-23-Jul-2024 Indexation Relief Applied', -res.old.cgResult.grandfatheringRelief, -res.new.cgResult.grandfatheringRelief, 'sub-row');
      }
      addRow('Less: Tax Rebate u/s 156', -res.old.rebateResult.rebate, -res.new.rebateResult.rebate);
      if (res.new.rebateResult.marginalRelief156 > 0) {
        addRow('Less: Sec 156 Marginal Relief (Above ₹12L)', 0, -res.new.rebateResult.marginalRelief156, 'sub-row');
      }
      addRow('Tax After Rebate', res.old.rebateResult.taxAfterRebate, res.new.rebateResult.taxAfterRebate, 'total-row');
      addRow('Add: Surcharge (before Marginal Relief)', res.old.surchargeResult.rawSurcharge, res.new.surchargeResult.rawSurcharge);
      if (res.old.surchargeResult.marginalRelief > 0 || res.new.surchargeResult.marginalRelief > 0) {
        addRow('Surcharge Marginal Relief Allowed', -res.old.surchargeResult.marginalRelief, -res.new.surchargeResult.marginalRelief, 'sub-row');
      }
      addRow('Add: Health & Education Cess @ 4%', res.old.cess, res.new.cess);
      addRow('Income tax including cess, before credits/interest (Rounded u/s 516)', res.old.finalTax, res.new.finalTax, 'final-row');

      document.getElementById('compBody').innerHTML = rows.join('');

      const cfBox = document.getElementById('carryForwardNote');
      const remainingBF = Object.values(res.broughtForward.old.remaining).reduce((a,b)=>a+b,0)+Object.values(res.broughtForward.new.remaining).reduce((a,b)=>a+b,0);
      if (remainingBF>0 || res.hpResult.oldHpLossCarryForward > 0 || res.hpResult.newHpLossDisallowed > 0 || res.businessLosses.oldCarryForward > 0 || res.businessLosses.newCarryForward > 0 || res.capitalLosses.shortCarryForward > 0 || res.capitalLosses.longCarryForward > 0) {
        cfBox.classList.remove('hidden');
        cfBox.innerHTML = `<strong>House Property Loss Carry Forward (Sec 110 — up to 8 Tax Years):</strong> `
          + `Old Regime unabsorbed loss to carry forward: <strong>₹${fmt(res.hpResult.oldHpLossCarryForward)}</strong> | `
          + `New Regime disallowed loss (no carry-forward): <strong>₹${fmt(res.hpResult.newHpLossDisallowed || 0)}</strong>.` + `<br>Unabsorbed ordinary business loss: old ₹${fmt(res.businessLosses.oldCarryForward)}, new ₹${fmt(res.businessLosses.newCarryForward)}. Unabsorbed capital losses: STCL ₹${fmt(res.capitalLosses.shortCarryForward)}, LTCL ₹${fmt(res.capitalLosses.longCarryForward)}. Carry-forward eligibility depends on statutory conditions and timely return filing.` + ['old','new'].map(r=>'<br>'+r+' regime remaining brought-forward losses: '+Object.entries(res.broughtForward[r].remaining).map(([k,v])=>k+' ₹'+fmt(v)).join('; ')).join('');
      } else {
        cfBox.classList.add('hidden');
      }
    }

    document.querySelectorAll('.step-tab').forEach(btn => {
      btn.addEventListener('click', () => goToStep(btn.dataset.step));
    });
    document.querySelectorAll('[data-goto]').forEach(btn => {
      btn.addEventListener('click', () => goToStep(btn.dataset.goto));
    });
    function handleInput(event) {
      const id=event.target.id;
      render();
    }
    initializeCurrencyFields();
    document.querySelectorAll('input, select').forEach(el => {
      el.addEventListener('input', handleInput);
      el.addEventListener('change', handleInput);
    });
    initializeFieldHelp();
    initializeDetailedForms(render);
    document.getElementById('resetBtn1').addEventListener('click', () => {
      window.location.reload();
    });

    document.querySelector('.step-tab.active').setAttribute('aria-current','step');
    render();
