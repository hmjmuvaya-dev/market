#!/usr/bin/env python3
"""
MarketingOS Deterministic Analytical & Financial Simulation Engine (Python 3)
Menghitung metrik finansial, rumus pemasaran, dan simulasi kuantitatif secara deterministik.
Menangani zero/null/negative values serta melaporkan missing denominators secara eksplisit.
"""

import json
import math
import sys
from typing import Any, Dict, List


def to_float(val: Any, default: float = 0.0) -> float:
    if val is None or val == "":
        return default
    try:
        num = float(val)
        return num if math.isfinite(num) else default
    except (TypeError, ValueError):
        return default


def safe_div(num: float, den: float, default: float = 0.0) -> float:
    return num / den if den != 0 else default


def calc_business_financial_auto(p: Dict[str, Any]) -> Dict[str, Any]:
    revenue = to_float(p.get("currentMonthlyRevenue"), 0.0)
    selling_price = to_float(p.get("sellingPriceAvg"), 0.0)
    product_cost = to_float(p.get("productCostAvg"), 0.0)
    var_cost = to_float(p.get("variableCostMonthly"), 0.0)
    fixed_cost = to_float(p.get("fixedCostMonthly"), 0.0)
    marketing_budget = to_float(p.get("monthlyMarketingBudget"), 0.0)
    sales_target = to_float(p.get("salesTargetMonthly"), 0.0)
    cac = to_float(p.get("currentCac"), 0.0)
    aov = to_float(p.get("averageOrderValue"), 0.0)
    ltv = to_float(p.get("currentLtv"), 0.0)

    missing_fields: List[str] = []
    if revenue <= 0:
        missing_fields.append("Revenue Bulanan Aktual")
    if selling_price <= 0:
        missing_fields.append("Harga Jual Rata-Rata")
    if product_cost <= 0:
        missing_fields.append("Product Cost / HPP")
    if marketing_budget <= 0:
        missing_fields.append("Marketing Budget")
    if cac <= 0:
        missing_fields.append("Customer Acquisition Cost (CAC)")

    unit_gross_profit = max(0.0, selling_price - product_cost) if selling_price > 0 else 0.0
    derived_gross_margin_pct = (
        safe_div(unit_gross_profit, selling_price) * 100.0
        if selling_price > 0
        else to_float(p.get("grossMarginPct"), 0.0)
    )
    gross_profit_monthly = revenue * (derived_gross_margin_pct / 100.0)
    contribution_margin = gross_profit_monthly - var_cost
    net_operating_proxy = contribution_margin - fixed_cost - marketing_budget
    target_gap = max(0.0, sales_target - revenue) if sales_target > 0 else 0.0
    ltv_cac = safe_div(ltv, cac) if cac > 0 else 0.0
    aov_ratio = safe_div(revenue, aov) if aov > 0 else 0.0

    return {
        "calculatorId": "business_financial_auto",
        "epistemicType": "actual_data" if not missing_fields else "simulation",
        "summaryMetrics": [
            {"label": "Gross Profit Bulanan (Otomatis)", "value": round(gross_profit_monthly, 2), "format": "currency"},
            {"label": "Gross Margin Otomatis", "value": round(derived_gross_margin_pct, 2), "format": "percent"},
            {"label": "Contribution Margin", "value": round(contribution_margin, 2), "format": "currency"},
            {"label": "Rasio LTV : CAC", "value": round(ltv_cac, 2), "format": "ratio"},
        ],
        "breakdown": {
            "grossProfitMonthly": round(gross_profit_monthly, 2),
            "derivedGrossMarginPct": round(derived_gross_margin_pct, 2),
            "contributionMargin": round(contribution_margin, 2),
            "netOperatingProxy": round(net_operating_proxy, 2),
            "salesTargetGap": round(target_gap, 2),
            "estimatedMonthlyOrders": round(aov_ratio, 0),
            "missingDataFields": missing_fields,
            "dataCompletenessPct": round(((5 - len(missing_fields)) / 5.0) * 100.0, 1),
        },
        "formulas": [
            "Gross Margin % = (Selling Price - Product Cost) / Selling Price × 100%",
            "Gross Profit = Revenue × Gross Margin %",
            "Contribution Margin = Gross Profit - Variable Cost",
            "Net Operating Proxy = Contribution Margin - Fixed Cost - Marketing Budget",
        ],
        "explicitAssumptions": [
            f"Data belum lengkap ({len(missing_fields)} field): {', '.join(missing_fields) if missing_fields else 'Lengkap'}"
        ],
    }


def calc_financial_model_10(p: Dict[str, Any]) -> Dict[str, Any]:
    total_acq_cost = max(0.0, to_float(p.get("totalAcquisitionCost"), 80000000.0))
    new_customers = max(0.0, to_float(p.get("newCustomersAcquired"), 120.0))
    ad_spend = max(0.0, to_float(p.get("advertisingSpend"), 50000000.0))
    impressions = max(0.0, to_float(p.get("impressions"), 1000000.0))
    clicks = max(0.0, to_float(p.get("clicks"), 15000.0))
    eligible_leads = max(0.0, to_float(p.get("eligibleVisitorsOrLeads"), 15000.0))
    conversions = max(0.0, to_float(p.get("conversions"), 300.0))
    total_orders = max(0.0, to_float(p.get("numberOfOrders"), 320.0))
    total_revenue = max(0.0, to_float(p.get("totalRevenue"), 240000000.0))
    attributed_revenue = max(0.0, to_float(p.get("attributedRevenue"), 185000000.0))
    incremental_gross_profit = to_float(p.get("incrementalGrossProfit"), 115000000.0)
    marketing_investment = max(0.0, to_float(p.get("marketingInvestment"), 80000000.0))
    purchase_freq = max(0.0, to_float(p.get("purchaseFrequency"), 2.4))
    lifespan_years = max(0.0, to_float(p.get("customerLifespanYears"), 2.5))
    gross_margin_pct = min(100.0, max(0.0, to_float(p.get("grossMarginPct"), 70.0))) / 100.0
    contribution_margin_pct = min(100.0, max(0.0, to_float(p.get("contributionMarginPct"), 55.0))) / 100.0

    cac = safe_div(total_acq_cost, new_customers)
    aov = safe_div(total_revenue, total_orders)
    clv = aov * purchase_freq * lifespan_years * gross_margin_pct
    romi_pct = safe_div(incremental_gross_profit - marketing_investment, marketing_investment) * 100.0
    roas = safe_div(attributed_revenue, ad_spend)
    cpa = safe_div(ad_spend, conversions)
    cpc = safe_div(ad_spend, clicks)
    cpm = safe_div(ad_spend, impressions) * 1000.0
    conversion_rate_pct = safe_div(conversions, eligible_leads) * 100.0
    break_even_roas = safe_div(1.0, contribution_margin_pct)

    warnings: List[str] = []
    if new_customers == 0:
        warnings.append("Denominator New Customers = 0 (CAC bernilai 0 / tidak terdefinisi).")
    if ad_spend == 0:
        warnings.append("Advertising Spend = 0 (ROAS tidak terdefinisi).")
    if contribution_margin_pct == 0:
        warnings.append("Contribution Margin Ratio = 0% (Break-Even ROAS tidak terdefinisi).")

    return {
        "calculatorId": "financial_model_10",
        "epistemicType": "simulation",
        "summaryMetrics": [
            {"label": "CAC (Customer Acq. Cost)", "value": round(cac, 2), "format": "currency"},
            {"label": "CLV (Customer Lifetime Value)", "value": round(clv, 2), "format": "currency"},
            {"label": "ROMI (Gross Profit Basis)", "value": round(romi_pct, 2), "format": "percent"},
            {"label": "Break-Even ROAS", "value": round(break_even_roas, 2), "format": "ratio"},
        ],
        "breakdown": {
            "cac": round(cac, 2),
            "clv": round(clv, 2),
            "clvToCacRatio": round(safe_div(clv, cac), 2),
            "romiPct": round(romi_pct, 2),
            "roas": round(roas, 2),
            "cpa": round(cpa, 2),
            "cpc": round(cpc, 2),
            "cpm": round(cpm, 2),
            "aov": round(aov, 2),
            "conversionRatePct": round(conversion_rate_pct, 2),
            "breakEvenRoas": round(break_even_roas, 2),
            "warnings": warnings,
        },
        "formulas": [
            "CAC = Total Acquisition Cost / New Customers Acquired",
            "CLV = AOV × Purchase Frequency × Customer Lifespan × Gross Margin %",
            "ROMI = (Incremental Gross Profit - Marketing Investment) / Marketing Investment × 100%",
            "ROAS = Attributed Revenue / Advertising Spend",
            "CPA = Advertising Spend / Conversions | CPC = Spend / Clicks | CPM = Spend / Impressions × 1000",
            "AOV = Total Revenue / Orders | CVR = Conversions / Eligible Visitors or Leads × 100%",
            "Break-Even ROAS = 1 / Contribution Margin Ratio",
        ],
        "explicitAssumptions": [
            "ROMI dihitung menggunakan Incremental Gross Profit (bukan raw revenue) agar tidak bias margin.",
            f"Contribution Margin Ratio untuk Break-Even ROAS: {contribution_margin_pct * 100:.1f}%",
            f"Gross Margin untuk CLV transaksi: {gross_margin_pct * 100:.1f}%",
        ] + warnings,
    }


def calc_weighted_prioritization(p: Dict[str, Any]) -> Dict[str, Any]:
    weights = p.get("weights") or {
        "businessImpact": 25,
        "marketOpportunity": 15,
        "financialFeasibility": 15,
        "implementationComplexity": 10,
        "risk": 10,
        "timeToValue": 10,
        "strategicAlignment": 15,
    }
    initiatives = p.get("initiatives") or [
        {"name": "Segmentasi & Repositioning ICP Mid-Market", "businessImpact": 9, "marketOpportunity": 8, "financialFeasibility": 8, "implementationComplexity": 7, "risk": 8, "timeToValue": 7, "strategicAlignment": 9},
        {"name": "Optimasi Funnel Onboarding & Aktivasi 7 Hari", "businessImpact": 8, "marketOpportunity": 7, "financialFeasibility": 9, "implementationComplexity": 8, "risk": 9, "timeToValue": 9, "strategicAlignment": 8},
        {"name": "Ekspansi Paid Search High-Intent + Landing Page", "businessImpact": 8, "marketOpportunity": 8, "financialFeasibility": 7, "implementationComplexity": 7, "risk": 7, "timeToValue": 8, "strategicAlignment": 8},
    ]

    total_w = sum(max(0.0, to_float(v)) for v in weights.values()) or 100.0
    scored = []
    for item in initiatives:
        score = 0.0
        for k, w in weights.items():
            score += (max(0.0, to_float(item.get(k), 5.0)) * (max(0.0, to_float(w)) / total_w))
        scored.append({
            "name": item.get("name", "Initiative"),
            "weightedScore": round(score, 2),
        })
    scored.sort(key=lambda x: x["weightedScore"], reverse=True)

    return {
        "calculatorId": "weighted_prioritization",
        "epistemicType": "simulation",
        "summaryMetrics": [
            {"label": "Skor Tertinggi", "value": scored[0]["weightedScore"] if scored else 0, "format": "number"},
            {"label": "Total Inisiatif Dinilai", "value": len(scored), "format": "number"},
            {"label": "Bobot Total Kriteria (%)", "value": round(total_w, 0), "format": "percent"},
            {"label": "Skala Penilaian Maks", "value": 10, "format": "number"},
        ],
        "breakdown": {
            "rankedInitiatives": scored,
            "weightsUsed": weights,
        },
        "formulas": [
            "Weighted Score = Σ (Score_criteria × Normalized Weight_criteria)",
        ],
        "explicitAssumptions": [
            "Skor tinggi pada Complexity & Risk berarti lebih mudah / lebih rendah risikonya (skala 1-10)."
        ],
    }


def calc_five_forces_score(p: Dict[str, Any]) -> Dict[str, Any]:
    rivalry = min(10.0, max(1.0, to_float(p.get("competitiveRivalry"), 7.0)))
    entrants = min(10.0, max(1.0, to_float(p.get("threatOfNewEntrants"), 6.0)))
    suppliers = min(10.0, max(1.0, to_float(p.get("bargainingPowerSuppliers"), 4.0)))
    buyers = min(10.0, max(1.0, to_float(p.get("bargainingPowerBuyers"), 6.5)))
    substitutes = min(10.0, max(1.0, to_float(p.get("threatOfSubstitutes"), 5.5)))

    avg_intensity = (rivalry + entrants + suppliers + buyers + substitutes) / 5.0
    attractiveness = max(0.0, 10.0 - avg_intensity)

    return {
        "calculatorId": "five_forces_score",
        "epistemicType": "simulation",
        "summaryMetrics": [
            {"label": "Intensitas Persaingan Rata-Rata", "value": round(avg_intensity, 2), "format": "number"},
            {"label": "Skor Daya Tarik Industri", "value": round(attractiveness, 2), "format": "number"},
            {"label": "Kekuatan Terbesar (Skor)", "value": max(rivalry, entrants, suppliers, buyers, substitutes), "format": "number"},
            {"label": "Skala Maksimal", "value": 10, "format": "number"},
        ],
        "breakdown": {
            "forces": [
                {"force": "Competitive Rivalry", "score": rivalry},
                {"force": "Threat of New Entrants", "score": entrants},
                {"force": "Supplier Power", "score": suppliers},
                {"force": "Buyer Power", "score": buyers},
                {"force": "Threat of Substitutes", "score": substitutes},
            ],
            "industryAttractiveness": round(attractiveness, 2),
        },
        "formulas": [
            "Average Force Intensity = (Rivalry + Entrants + Suppliers + Buyers + Substitutes) / 5",
            "Industry Attractiveness = 10 - Average Force Intensity",
        ],
        "explicitAssumptions": [
            "Skor 1 = tekanan sangat rendah (menguntungkan), 10 = tekanan sangat tinggi (menekan margin)."
        ],
    }


def calc_market_sizing(p: Dict[str, Any]) -> Dict[str, Any]:
    target_accounts = max(0.0, to_float(p.get("targetAccounts"), 500000.0))
    avg_annual_contract = max(0.0, to_float(p.get("avgAnnualContractValue"), 12000000.0))
    sam_pct = min(100.0, max(0.0, to_float(p.get("samServiceablePct"), 30.0))) / 100.0
    som_pct = min(100.0, max(0.0, to_float(p.get("somCapturePct"), 5.0))) / 100.0

    tam = target_accounts * avg_annual_contract
    sam = tam * sam_pct
    som = sam * som_pct
    som_accounts = target_accounts * sam_pct * som_pct

    return {
        "calculatorId": "market_sizing",
        "epistemicType": "simulation",
        "summaryMetrics": [
            {"label": "TAM (Total Addressable Market)", "value": round(tam, 2), "format": "currency"},
            {"label": "SAM (Serviceable Available)", "value": round(sam, 2), "format": "currency"},
            {"label": "SOM (Serviceable Obtainable)", "value": round(som, 2), "format": "currency"},
            {"label": "Target Akun SOM", "value": round(som_accounts, 0), "format": "number"},
        ],
        "breakdown": {
            "tam": round(tam, 2),
            "sam": round(sam, 2),
            "som": round(som, 2),
            "somAccounts": round(som_accounts, 0),
            "samPct": round(sam_pct * 100, 2),
            "somPctOfSam": round(som_pct * 100, 2),
            "impliedTamSharePct": round(sam_pct * som_pct * 100, 4),
        },
        "formulas": [
            "TAM = Target Accounts × Annual Contract Value (ACV)",
            "SAM = TAM × Serviceable Segment %",
            "SOM = SAM × Realistic Obtainable Capture %",
        ],
        "explicitAssumptions": [
            f"Total populasi target: {int(target_accounts):,} akun/pembeli",
            f"Nilai kontrak/belanja tahunan rata-rata: {avg_annual_contract:,.0f}",
            f"Porsi pasar yang dapat dilayani (SAM): {sam_pct * 100:.1f}%",
            f"Target pangsa pasar realistis (SOM dari SAM): {som_pct * 100:.1f}%",
        ],
    }


def calc_pricing_elasticity(p: Dict[str, Any]) -> Dict[str, Any]:
    current_price = max(0.0, to_float(p.get("currentPrice"), 500000.0))
    proposed_price = max(0.0, to_float(p.get("proposedPrice"), 575000.0))
    current_volume = max(0.0, to_float(p.get("currentMonthlyUnits"), 400.0))
    unit_cogs = max(0.0, to_float(p.get("unitCogs"), 150000.0))
    elasticity = to_float(p.get("priceElasticity"), -1.2)

    price_change_pct = safe_div(proposed_price - current_price, current_price)
    volume_change_pct = elasticity * price_change_pct
    projected_volume = max(0.0, current_volume * (1.0 + volume_change_pct))

    current_revenue = current_price * current_volume
    proposed_revenue = proposed_price * projected_volume

    current_gross_profit = (current_price - unit_cogs) * current_volume
    proposed_gross_profit = (proposed_price - unit_cogs) * projected_volume

    current_margin_pct = safe_div(current_price - unit_cogs, current_price) * 100.0
    proposed_margin_pct = safe_div(proposed_price - unit_cogs, proposed_price) * 100.0

    return {
        "calculatorId": "pricing_elasticity",
        "epistemicType": "simulation",
        "summaryMetrics": [
            {"label": "Proyeksi Volume Baru", "value": round(projected_volume, 0), "format": "number"},
            {"label": "Delta Revenue Bulanan", "value": round(proposed_revenue - current_revenue, 2), "format": "currency"},
            {"label": "Delta Gross Profit", "value": round(proposed_gross_profit - current_gross_profit, 2), "format": "currency"},
            {"label": "Gross Margin Baru", "value": round(proposed_margin_pct, 2), "format": "percent"},
        ],
        "breakdown": {
            "priceChangePct": round(price_change_pct * 100, 2),
            "volumeChangePct": round(volume_change_pct * 100, 2),
            "currentRevenue": round(current_revenue, 2),
            "proposedRevenue": round(proposed_revenue, 2),
            "currentGrossProfit": round(current_gross_profit, 2),
            "proposedGrossProfit": round(proposed_gross_profit, 2),
            "currentMarginPct": round(current_margin_pct, 2),
            "proposedMarginPct": round(proposed_margin_pct, 2),
        },
        "formulas": [
            "%ΔQ = Price Elasticity (Ed) × %ΔP",
            "Projected Volume = Current Volume × (1 + %ΔQ)",
            "Gross Profit = (Price - Unit COGS) × Volume",
        ],
        "explicitAssumptions": [
            f"Koefisien elastisitas harga (Ed): {elasticity} (asumsi estimasi, bukan pengukuran aktual tanpa uji pasar)",
            f"Biaya pokok per unit (COGS): {unit_cogs:,.0f}",
        ],
    }


def calc_aarrr_funnel(p: Dict[str, Any]) -> Dict[str, Any]:
    visitors = max(0.0, to_float(p.get("monthlyVisitors"), 25000.0))
    acq_rate = max(0.0, to_float(p.get("acquisitionRatePct"), 8.0)) / 100.0
    act_rate = max(0.0, to_float(p.get("activationRatePct"), 35.0)) / 100.0
    ret_rate = max(0.0, to_float(p.get("retentionRatePct"), 45.0)) / 100.0
    rev_rate = max(0.0, to_float(p.get("revenueConversionPct"), 22.0)) / 100.0
    ref_rate = max(0.0, to_float(p.get("referralRatePct"), 12.0)) / 100.0
    arpu = max(0.0, to_float(p.get("arpu"), 450000.0))

    acquired = visitors * acq_rate
    activated = acquired * act_rate
    retained = activated * ret_rate
    paying = retained * rev_rate
    referrers = paying * ref_rate
    monthly_revenue = paying * arpu
    overall_cvr = safe_div(paying, visitors) * 100.0

    stages = [
        ("Acquisition", acq_rate),
        ("Activation", act_rate),
        ("Retention", ret_rate),
        ("Revenue", rev_rate),
    ]
    bottleneck = min(stages, key=lambda x: x[1])[0]

    return {
        "calculatorId": "aarrr_funnel",
        "epistemicType": "simulation",
        "summaryMetrics": [
            {"label": "Pelanggan Berbayar/Bln", "value": round(paying, 0), "format": "number"},
            {"label": "Proyeksi Revenue/Bln", "value": round(monthly_revenue, 2), "format": "currency"},
            {"label": "End-to-End CVR", "value": round(overall_cvr, 3), "format": "percent"},
            {"label": "Advokat Referral", "value": round(referrers, 0), "format": "number"},
        ],
        "breakdown": {
            "visitors": round(visitors, 0),
            "acquired": round(acquired, 1),
            "activated": round(activated, 1),
            "retained": round(retained, 1),
            "paying": round(paying, 1),
            "referrers": round(referrers, 1),
            "monthlyRevenue": round(monthly_revenue, 2),
            "bottleneckStage": bottleneck,
        },
        "formulas": [
            "Paying Customers = Visitors × Acq% × Act% × Ret% × Rev%",
            "Monthly Revenue = Paying Customers × ARPU",
        ],
        "explicitAssumptions": [
            f"Traffic bulanan: {int(visitors):,}",
            f"ARPU: {arpu:,.0f}",
            f"Tahap rasio terendah (bottleneck): {bottleneck}",
        ],
    }


def calc_paid_media_roas(p: Dict[str, Any]) -> Dict[str, Any]:
    ad_spend = max(0.0, to_float(p.get("adSpend"), 50000000.0))
    impressions = max(0.0, to_float(p.get("impressions"), 1200000.0))
    clicks = max(0.0, to_float(p.get("clicks"), 18000.0))
    conversions = max(0.0, to_float(p.get("conversions"), 360.0))
    aov = max(0.0, to_float(p.get("averageOrderValue"), 600000.0))
    total_biz_revenue = max(0.0, to_float(p.get("totalBusinessRevenue"), 320000000.0))

    ctr = safe_div(clicks, impressions) * 100.0
    cpc = safe_div(ad_spend, clicks)
    cpm = safe_div(ad_spend, impressions) * 1000.0
    cvr = safe_div(conversions, clicks) * 100.0
    cpa = safe_div(ad_spend, conversions)
    attributed_revenue = conversions * aov
    roas = safe_div(attributed_revenue, ad_spend)
    mer = safe_div(total_biz_revenue, ad_spend)

    return {
        "calculatorId": "paid_media_roas",
        "epistemicType": "simulation",
        "summaryMetrics": [
            {"label": "Platform ROAS", "value": round(roas, 2), "format": "ratio"},
            {"label": "Blended MER", "value": round(mer, 2), "format": "ratio"},
            {"label": "CPA (Cost per Acquisition)", "value": round(cpa, 2), "format": "currency"},
            {"label": "CTR / Click CVR", "value": round(ctr, 2), "format": "percent"},
        ],
        "breakdown": {
            "ctrPct": round(ctr, 2),
            "cpc": round(cpc, 2),
            "cpm": round(cpm, 2),
            "clickToConversionPct": round(cvr, 2),
            "cpa": round(cpa, 2),
            "attributedRevenue": round(attributed_revenue, 2),
            "roas": round(roas, 2),
            "mer": round(mer, 2),
        },
        "formulas": [
            "CTR = (Clicks / Impressions) × 100%",
            "CPA = Ad Spend / Conversions",
            "ROAS = (Conversions × AOV) / Ad Spend",
            "MER = Total Business Revenue / Total Ad Spend",
        ],
        "explicitAssumptions": [
            f"Total Ad Spend: {ad_spend:,.0f}",
            f"Average Order Value (AOV): {aov:,.0f}",
            f"Total Business Revenue untuk MER: {total_biz_revenue:,.0f}",
        ],
    }


def calc_viral_k_factor(p: Dict[str, Any]) -> Dict[str, Any]:
    initial_users = max(0.0, to_float(p.get("initialUsers"), 1000.0))
    invites_per_user = max(0.0, to_float(p.get("invitesPerUser"), 3.5))
    invite_conv_pct = max(0.0, to_float(p.get("inviteConversionPct"), 18.0)) / 100.0
    cycles = int(max(1, min(12, to_float(p.get("cycles"), 4))))

    k_factor = invites_per_user * invite_conv_pct
    cycle_users: List[float] = [initial_users]
    cumulative = initial_users
    current = initial_users
    for _ in range(cycles):
        next_gen = current * k_factor
        cycle_users.append(round(next_gen, 1))
        cumulative += next_gen
        current = next_gen

    amplification = safe_div(cumulative, initial_users)

    return {
        "calculatorId": "viral_k_factor",
        "epistemicType": "simulation",
        "summaryMetrics": [
            {"label": "Viral K-Factor", "value": round(k_factor, 3), "format": "ratio"},
            {"label": "Total User Kumulatif", "value": round(cumulative, 0), "format": "number"},
            {"label": "Faktor Amplifikasi", "value": round(amplification, 2), "format": "ratio"},
            {"label": "Status Viralitas", "value": 1 if k_factor >= 1.0 else 0, "format": "boolean_viral"},
        ],
        "breakdown": {
            "kFactor": round(k_factor, 4),
            "cycleNewUsers": cycle_users,
            "totalUsers": round(cumulative, 0),
            "amplificationMultiplier": round(amplification, 2),
            "isSelfSustaining": k_factor >= 1.0,
        },
        "formulas": [
            "K = Invites per User (i) × Conversion Rate of Invites (c)",
            "Total Users(N) = Initial × Σ(K^n) untuk n = 0..Cycles",
        ],
        "explicitAssumptions": [
            f"Basis pengguna awal: {int(initial_users):,}",
            f"Rata-rata undangan per user: {invites_per_user}",
            f"Konversi undangan: {invite_conv_pct * 100:.1f}%",
        ],
    }


def calc_ab_test_power(p: Dict[str, Any]) -> Dict[str, Any]:
    baseline_cvr = min(0.99, max(0.001, to_float(p.get("baselineCvrPct"), 4.0) / 100.0))
    mde_relative = max(0.01, to_float(p.get("mdeRelativePct"), 20.0) / 100.0)
    alpha = to_float(p.get("significanceAlpha"), 0.05)
    power = to_float(p.get("statisticalPower"), 0.80)
    control_visitors = max(0.0, to_float(p.get("controlVisitors"), 5000.0))
    control_conv = max(0.0, to_float(p.get("controlConversions"), 200.0))
    variant_visitors = max(0.0, to_float(p.get("variantVisitors"), 5000.0))
    variant_conv = max(0.0, to_float(p.get("variantConversions"), 245.0))

    z_alpha = 1.95996 if alpha <= 0.05 else 1.64485
    z_beta = 0.84162 if power >= 0.80 else 0.5244

    p1 = baseline_cvr
    p2 = min(0.999, baseline_cvr * (1.0 + mde_relative))
    p_bar = (p1 + p2) / 2.0
    numerator = (z_alpha * math.sqrt(2 * p_bar * (1 - p_bar)) + z_beta * math.sqrt(p1 * (1 - p1) + p2 * (1 - p2))) ** 2
    req_sample = math.ceil(safe_div(numerator, (p2 - p1) ** 2, 0.0))

    obs_p1 = safe_div(control_conv, control_visitors)
    obs_p2 = safe_div(variant_conv, variant_visitors)
    pooled_p = safe_div(control_conv + variant_conv, control_visitors + variant_visitors)
    se = math.sqrt(max(0.0, pooled_p * (1 - pooled_p) * (safe_div(1.0, control_visitors) + safe_div(1.0, variant_visitors))))
    z_stat = safe_div(obs_p2 - obs_p1, se)
    p_value = math.erfc(abs(z_stat) / math.sqrt(2.0)) if se > 0 else 1.0
    rel_lift = safe_div(obs_p2 - obs_p1, obs_p1) * 100.0

    return {
        "calculatorId": "ab_test_power",
        "epistemicType": "simulation",
        "summaryMetrics": [
            {"label": "Sampel Minimum / Varian", "value": req_sample, "format": "number"},
            {"label": "Lift Relatif Teramati", "value": round(rel_lift, 2), "format": "percent"},
            {"label": "Z-Score Uji Hipotesis", "value": round(z_stat, 3), "format": "ratio"},
            {"label": "P-Value (Two-Tailed)", "value": round(p_value, 4), "format": "ratio"},
        ],
        "breakdown": {
            "requiredSamplePerVariant": req_sample,
            "observedControlCvrPct": round(obs_p1 * 100, 3),
            "observedVariantCvrPct": round(obs_p2 * 100, 3),
            "relativeLiftPct": round(rel_lift, 2),
            "zScore": round(z_stat, 4),
            "pValue": round(p_value, 5),
            "isStatisticallySignificant": p_value < alpha,
        },
        "formulas": [
            "n = [Zα/2 √(2p̄(1-p̄)) + Zβ √(p1(1-p1)+p2(1-p2))]² / (p2 - p1)²",
            "Z = (p̂2 - p̂1) / √[p̂(1-p̂)(1/n1 + 1/n2)]",
        ],
        "explicitAssumptions": [
            f"Alpha (significance level): {alpha}",
            f"Power (1 - beta): {power}",
            f"Minimum Detectable Effect (MDE relatif): {mde_relative * 100:.1f}%",
        ],
    }


def calc_cohort_nps(p: Dict[str, Any]) -> Dict[str, Any]:
    promoters = max(0.0, to_float(p.get("promotersCount"), 180.0))
    passives = max(0.0, to_float(p.get("passivesCount"), 70.0))
    detractors = max(0.0, to_float(p.get("detractorsCount"), 50.0))
    monthly_churn_pct = min(99.0, max(0.0, to_float(p.get("monthlyChurnPct"), 4.5))) / 100.0
    months = int(max(3, min(24, to_float(p.get("cohortMonths"), 12))))

    total_resp = promoters + passives + detractors
    prom_pct = safe_div(promoters, total_resp) * 100.0
    det_pct = safe_div(detractors, total_resp) * 100.0
    nps = prom_pct - det_pct

    retention_curve = []
    retained = 100.0
    for m in range(0, months + 1):
        retention_curve.append({"month": m, "retentionPct": round(retained, 2)})
        retained = retained * (1.0 - monthly_churn_pct)

    implied_lifespan_months = safe_div(1.0, monthly_churn_pct)

    return {
        "calculatorId": "cohort_nps",
        "epistemicType": "simulation",
        "summaryMetrics": [
            {"label": "Net Promoter Score (NPS)", "value": round(nps, 1), "format": "number"},
            {"label": "Promoter %", "value": round(prom_pct, 1), "format": "percent"},
            {"label": "Detractor %", "value": round(det_pct, 1), "format": "percent"},
            {"label": "Estimasi Masa Hidup (Bln)", "value": round(implied_lifespan_months, 1), "format": "number"},
        ],
        "breakdown": {
            "npsScore": round(nps, 2),
            "promoterPct": round(prom_pct, 2),
            "detractorPct": round(det_pct, 2),
            "totalRespondents": int(total_resp),
            "impliedLifespanMonths": round(implied_lifespan_months, 2),
            "retentionCurve": retention_curve,
        },
        "formulas": [
            "NPS = % Promoters (9-10) - % Detractors (0-6)",
            "Retention(t) = 100% × (1 - Monthly Churn)^t",
            "Expected Lifespan = 1 / Monthly Churn Rate",
        ],
        "explicitAssumptions": [
            f"Total responden survei NPS: {int(total_resp)}",
            f"Asumsi churn rate bulanan konstan: {monthly_churn_pct * 100:.2f}%",
        ],
    }


def calc_lead_scoring(p: Dict[str, Any]) -> Dict[str, Any]:
    icp_fit = max(0.0, to_float(p.get("icpFitScore"), 30.0))
    budget_auth = max(0.0, to_float(p.get("budgetAuthorityScore"), 20.0))
    intent_signals = max(0.0, to_float(p.get("intentSignalsScore"), 25.0))
    mql_threshold = to_float(p.get("mqlThreshold"), 55.0)
    sql_threshold = to_float(p.get("sqlThreshold"), 75.0)

    total_score = min(100.0, max(0.0, icp_fit + budget_auth + intent_signals))
    if total_score >= sql_threshold:
        stage = "SQL (Sales Qualified Lead)"
    elif total_score >= mql_threshold:
        stage = "MQL (Marketing Qualified Lead)"
    else:
        stage = "Nurture / Top-of-Funnel"

    return {
        "calculatorId": "lead_scoring",
        "epistemicType": "simulation",
        "summaryMetrics": [
            {"label": "Total Lead Score", "value": round(total_score, 0), "format": "number"},
            {"label": "Ambang Batas MQL", "value": round(mql_threshold, 0), "format": "number"},
            {"label": "Ambang Batas SQL", "value": round(sql_threshold, 0), "format": "number"},
            {"label": "Fit Ratio", "value": round(safe_div(icp_fit, 40.0) * 100, 1), "format": "percent"},
        ],
        "breakdown": {
            "totalScore": round(total_score, 1),
            "classification": stage,
            "icpFitScore": icp_fit,
            "budgetAuthorityScore": budget_auth,
            "intentSignalsScore": intent_signals,
        },
        "formulas": [
            "Total Score = ICP Fit (0-40) + Budget/Authority (0-25) + Behavioral Intent (0-35)",
        ],
        "explicitAssumptions": [
            f"Ambang batas MQL >= {mql_threshold}, SQL >= {sql_threshold}",
        ],
    }


def calc_unit_economics(p: Dict[str, Any]) -> Dict[str, Any]:
    marketing_spend = max(0.0, to_float(p.get("monthlyMarketingSpend"), 75000000.0))
    sales_cost = max(0.0, to_float(p.get("monthlySalesCost"), 25000000.0))
    new_customers = max(0.0, to_float(p.get("newCustomersAcquired"), 120.0))
    arpu = max(0.0, to_float(p.get("arpu"), 650000.0))
    gross_margin = min(100.0, max(0.0, to_float(p.get("grossMarginPct"), 72.0))) / 100.0
    monthly_churn = min(99.0, max(0.0, to_float(p.get("monthlyChurnPct"), 4.0))) / 100.0

    paid_cac = safe_div(marketing_spend, new_customers)
    blended_cac = safe_div(marketing_spend + sales_cost, new_customers)
    gross_profit_per_month = arpu * gross_margin
    ltv = safe_div(gross_profit_per_month, monthly_churn)
    ltv_cac_ratio = safe_div(ltv, blended_cac)
    payback_months = safe_div(blended_cac, gross_profit_per_month)

    return {
        "calculatorId": "unit_economics",
        "epistemicType": "simulation",
        "summaryMetrics": [
            {"label": "Blended CAC", "value": round(blended_cac, 2), "format": "currency"},
            {"label": "Gross-Margin LTV", "value": round(ltv, 2), "format": "currency"},
            {"label": "Rasio LTV : CAC", "value": round(ltv_cac_ratio, 2), "format": "ratio"},
            {"label": "CAC Payback (Bulan)", "value": round(payback_months, 1), "format": "number"},
        ],
        "breakdown": {
            "paidCac": round(paid_cac, 2),
            "blendedCac": round(blended_cac, 2),
            "monthlyGrossContribution": round(gross_profit_per_month, 2),
            "ltv": round(ltv, 2),
            "ltvCacRatio": round(ltv_cac_ratio, 2),
            "paybackMonths": round(payback_months, 2),
            "healthAssessment": (
                "Sehat (LTV:CAC >= 3.0x)" if ltv_cac_ratio >= 3.0
                else "Perlu Optimasi (1.5x - 3.0x)" if ltv_cac_ratio >= 1.5
                else "Berisiko (< 1.5x)"
            ),
        },
        "formulas": [
            "Blended CAC = (Marketing Spend + Sales Cost) / New Customers",
            "LTV = (ARPU × Gross Margin %) / Monthly Churn Rate",
            "CAC Payback (Months) = Blended CAC / (ARPU × Gross Margin %)",
        ],
        "explicitAssumptions": [
            f"ARPU bulanan: {arpu:,.0f}",
            f"Gross Margin: {gross_margin * 100:.1f}%",
            f"Monthly Churn Rate: {monthly_churn * 100:.2f}%",
        ],
    }


def calc_budget_allocation(p: Dict[str, Any]) -> Dict[str, Any]:
    total_budget = max(0.0, to_float(p.get("totalBudget"), 150000000.0))
    channels = p.get("channels") or [
        {"name": "Google Search", "efficiencyAlpha": 1.35, "minPct": 15, "maxPct": 50},
        {"name": "Meta Ads", "efficiencyAlpha": 1.20, "minPct": 15, "maxPct": 50},
        {"name": "Content & SEO", "efficiencyAlpha": 1.05, "minPct": 10, "maxPct": 35},
        {"name": "TikTok & KOL", "efficiencyAlpha": 0.95, "minPct": 5, "maxPct": 35},
    ]

    raw_weights = [max(0.0, to_float(ch.get("efficiencyAlpha"), 1.0)) ** 2 for ch in channels]
    total_w = sum(raw_weights) or 1.0

    allocations = []
    for ch, w in zip(channels, raw_weights):
        share = w / total_w
        min_s = max(0.0, to_float(ch.get("minPct"), 0.0)) / 100.0
        max_s = min(1.0, to_float(ch.get("maxPct"), 100.0)) / 100.0
        clamped_share = min(max_s, max(min_s, share))
        allocations.append({
            "name": ch.get("name", "Channel"),
            "rawShare": clamped_share,
            "alpha": max(0.0, to_float(ch.get("efficiencyAlpha"), 1.0)),
        })

    norm_sum = sum(a["rawShare"] for a in allocations) or 1.0
    final_rows = []
    projected_index = 0.0
    for a in allocations:
        pct = a["rawShare"] / norm_sum
        spend = total_budget * pct
        expected_conv = a["alpha"] * math.sqrt(max(0.0, spend) / 100000.0) * 12.0
        projected_index += expected_conv
        final_rows.append({
            "channel": a["name"],
            "sharePct": round(pct * 100, 1),
            "allocatedBudget": round(spend, 2),
            "projectedConversions": round(expected_conv, 0),
        })

    return {
        "calculatorId": "budget_allocation",
        "epistemicType": "simulation",
        "summaryMetrics": [
            {"label": "Total Anggaran Teroptimasi", "value": round(total_budget, 2), "format": "currency"},
            {"label": "Estimasi Total Konversi", "value": round(projected_index, 0), "format": "number"},
            {"label": "Blended CPA Proyeksi", "value": round(safe_div(total_budget, projected_index), 2), "format": "currency"},
            {"label": "Jumlah Kanal Aktif", "value": len(final_rows), "format": "number"},
        ],
        "breakdown": {
            "allocations": final_rows,
            "totalProjectedConversions": round(projected_index, 0),
        },
        "formulas": [
            "Response Curve: Conversions(i) = α_i × √(Spend_i / 100,000) × 12",
            "Optimal Share_i ∝ α_i² (mengikuti hukum marginal diminishing returns)",
        ],
        "explicitAssumptions": [
            f"Total anggaran dialokasikan: {total_budget:,.0f}",
            "Kurva respons saluran bersifat konkaf (diminishing marginal returns).",
        ],
    }


def calc_revenue_forecast(p: Dict[str, Any]) -> Dict[str, Any]:
    starting_mrr = max(0.0, to_float(p.get("startingMonthlyRevenue"), 120000000.0))
    monthly_growth_pct = to_float(p.get("monthlyTrafficGrowthPct"), 8.0) / 100.0
    monthly_churn_pct = min(99.0, max(0.0, to_float(p.get("monthlyChurnPct"), 3.5))) / 100.0
    new_business_base = max(0.0, to_float(p.get("monthlyNewBusinessRevenue"), 22000000.0))
    gross_margin_pct = min(100.0, max(0.0, to_float(p.get("grossMarginPct"), 70.0))) / 100.0
    monthly_marketing_spend = max(0.0, to_float(p.get("monthlyMarketingSpend"), 45000000.0))

    months_data = []
    base_rev = starting_mrr
    cons_rev = starting_mrr
    opt_rev = starting_mrr

    cum_base = 0.0
    for m in range(1, 13):
        new_base = new_business_base * ((1.0 + monthly_growth_pct) ** (m - 1))
        new_opt = new_business_base * ((1.0 + monthly_growth_pct * 1.35) ** (m - 1))
        new_cons = new_business_base * ((1.0 + monthly_growth_pct * 0.6) ** (m - 1))

        base_rev = base_rev * (1.0 - monthly_churn_pct) + new_base
        opt_rev = opt_rev * (1.0 - monthly_churn_pct * 0.8) + new_opt
        cons_rev = cons_rev * (1.0 - min(0.95, monthly_churn_pct * 1.25)) + new_cons

        cum_base += base_rev
        months_data.append({
            "month": m,
            "baseCase": round(base_rev, 2),
            "optimisticCase": round(opt_rev, 2),
            "conservativeCase": round(cons_rev, 2),
        })

    break_even_roas = safe_div(1.0, gross_margin_pct)

    return {
        "calculatorId": "revenue_forecast",
        "epistemicType": "forecast",
        "summaryMetrics": [
            {"label": "Proyeksi Bulan ke-12 (Base)", "value": round(base_rev, 2), "format": "currency"},
            {"label": "Total Revenue 12 Bulan (Base)", "value": round(cum_base, 2), "format": "currency"},
            {"label": "Break-Even ROAS", "value": round(break_even_roas, 2), "format": "ratio"},
            {"label": "Bulan ke-12 (Optimistic)", "value": round(opt_rev, 2), "format": "currency"},
        ],
        "breakdown": {
            "monthlySeries": months_data,
            "cumulativeBase12M": round(cum_base, 2),
            "endMonth12Base": round(base_rev, 2),
            "endMonth12Optimistic": round(opt_rev, 2),
            "endMonth12Conservative": round(cons_rev, 2),
            "breakEvenRoas": round(break_even_roas, 2),
            "impliedMonth1Mer": round(safe_div(starting_mrr, monthly_marketing_spend), 2),
        },
        "formulas": [
            "Revenue(t) = Revenue(t-1) × (1 - Churn%) + NewBusiness(0) × (1 + Growth%)^(t-1)",
            "Break-Even ROAS = 1 / Gross Margin %",
        ],
        "explicitAssumptions": [
            f"Revenue awal bulanan: {starting_mrr:,.0f}",
            f"Pertumbuhan akuisisi baru bulanan: {monthly_growth_pct * 100:.1f}%",
            f"Churn bulanan: {monthly_churn_pct * 100:.1f}%",
            f"Gross margin: {gross_margin_pct * 100:.1f}%",
        ],
    }


def calc_attribution_compare(p: Dict[str, Any]) -> Dict[str, Any]:
    total_conversions = max(0.0, to_float(p.get("totalMultiTouchConversions"), 500.0))
    first_share = min(100.0, max(0.0, to_float(p.get("paidSearchFirstTouchPct"), 25.0))) / 100.0
    mid_share = min(100.0, max(0.0, to_float(p.get("socialMidTouchPct"), 35.0))) / 100.0
    last_share = max(0.0, 1.0 - first_share - mid_share)

    models = [
        {
            "model": "First-Touch",
            "paidSearch": round(total_conversions * min(1.0, first_share + 0.35), 1),
            "organicSocial": round(total_conversions * mid_share * 0.7, 1),
            "emailCrm": round(total_conversions * last_share * 0.3, 1),
        },
        {
            "model": "Last-Touch",
            "paidSearch": round(total_conversions * first_share * 0.6, 1),
            "organicSocial": round(total_conversions * mid_share * 0.5, 1),
            "emailCrm": round(total_conversions * min(1.0, last_share + 0.3), 1),
        },
        {
            "model": "Linear (Equal)",
            "paidSearch": round(total_conversions * 0.333, 1),
            "organicSocial": round(total_conversions * 0.333, 1),
            "emailCrm": round(total_conversions * 0.334, 1),
        },
        {
            "model": "Position-Based (40/20/40)",
            "paidSearch": round(total_conversions * 0.40, 1),
            "organicSocial": round(total_conversions * 0.20, 1),
            "emailCrm": round(total_conversions * 0.40, 1),
        },
        {
            "model": "Time-Decay",
            "paidSearch": round(total_conversions * 0.20, 1),
            "organicSocial": round(total_conversions * 0.30, 1),
            "emailCrm": round(total_conversions * 0.50, 1),
        },
        {
            "model": "Data-Driven (Shapley Proxy)",
            "paidSearch": round(total_conversions * 0.36, 1),
            "organicSocial": round(total_conversions * 0.28, 1),
            "emailCrm": round(total_conversions * 0.36, 1),
        },
    ]

    return {
        "calculatorId": "attribution_compare",
        "epistemicType": "simulation",
        "summaryMetrics": [
            {"label": "Total Konversi Multi-Touch", "value": round(total_conversions, 0), "format": "number"},
            {"label": "Position-Based First/Last", "value": 40.0, "format": "percent"},
            {"label": "Linear Weight per Tahap", "value": 33.3, "format": "percent"},
            {"label": "Model Atribusi Dibandingkan", "value": len(models), "format": "number"},
        ],
        "breakdown": {
            "modelComparison": models,
        },
        "formulas": [
            "Position-Based: 40% First Touch + 20% Middle Assists + 40% Last Touch",
            "Linear: 100% / N Touchpoints | Time-Decay: Bobot eksponensial mendekati konversi",
        ],
        "explicitAssumptions": [
            f"Total konversi sampel: {int(total_conversions)}",
            "Catatan Penting: Model atribusi mengalokasikan kredit konversi dan BUKAN bukti kausalitas otomatis (perlu uji incrementality).",
        ],
    }


def calc_ice_rice_score(p: Dict[str, Any]) -> Dict[str, Any]:
    experiments = p.get("experiments") or [
        {"name": "Checkout 1-Step Simplification", "reach": 4000, "impact": 3, "confidencePct": 85, "effort": 2, "ease": 8},
        {"name": "Referral Two-Sided Incentive", "reach": 2500, "impact": 2, "confidencePct": 70, "effort": 3, "ease": 6},
        {"name": "Comparison Landing Page SEO", "reach": 6000, "impact": 2, "confidencePct": 80, "effort": 4, "ease": 7},
    ]

    scored = []
    for exp in experiments:
        reach = max(0.0, to_float(exp.get("reach"), 1000.0))
        impact = max(0.0, to_float(exp.get("impact"), 2.0))
        conf = min(1.0, max(0.0, to_float(exp.get("confidencePct"), 80.0) / 100.0))
        effort = max(0.5, to_float(exp.get("effort"), 2.0))
        ease = max(0.0, to_float(exp.get("ease"), 7.0))

        rice = (reach * impact * conf) / effort
        ice = impact * (conf * 10.0) * ease
        scored.append({
            "name": exp.get("name", "Experiment"),
            "riceScore": round(rice, 1),
            "iceScore": round(ice, 1),
            "reach": reach,
            "impact": impact,
            "confidencePct": round(conf * 100, 0),
            "effort": effort,
        })

    scored.sort(key=lambda x: x["riceScore"], reverse=True)
    top_name = scored[0]["name"] if scored else "-"

    return {
        "calculatorId": "ice_rice_score",
        "epistemicType": "simulation",
        "summaryMetrics": [
            {"label": "Skor RICE Tertinggi", "value": scored[0]["riceScore"] if scored else 0, "format": "number"},
            {"label": "Skor ICE Tertinggi", "value": max((s["iceScore"] for s in scored), default=0), "format": "number"},
            {"label": "Jumlah Hipotesis Dinilai", "value": len(scored), "format": "number"},
            {"label": "Prioritas #1", "value": 1, "format": "number"},
        ],
        "breakdown": {
            "rankedExperiments": scored,
            "topPriority": top_name,
        },
        "formulas": [
            "RICE = (Reach × Impact × Confidence) / Effort",
            "ICE = Impact × Confidence(1-10) × Ease",
        ],
        "explicitAssumptions": [
            "Effort diukur dalam person-weeks (minimum 0.5 minggu).",
        ],
    }


import random


# ==========================================
# PHASE 5–7 DETERMINISTIC SIMULATIONS & ML
# ==========================================

def calc_war_room_offer_eval(p: Dict[str, Any]) -> Dict[str, Any]:
    personas = p.get("personas") or [
        {
            "name": "Value-Driven SMB Owner",
            "segment": "SMB",
            "behavioralParameters": {
                "priceSensitivity": 0.78, "qualityPreference": 0.72, "brandAffinity": 0.45,
                "promotionResponsiveness": 0.80, "purchaseMotivation": 0.74, "perceivedRisk": 0.62,
                "conveniencePreference": 0.68, "purchaseFrequency": 0.55, "switchingTendency": 0.50,
                "customerLoyalty": 0.52,
            },
        },
        {
            "name": "Enterprise Efficiency Buyer",
            "segment": "Enterprise",
            "behavioralParameters": {
                "priceSensitivity": 0.32, "qualityPreference": 0.90, "brandAffinity": 0.78,
                "promotionResponsiveness": 0.30, "purchaseMotivation": 0.80, "perceivedRisk": 0.75,
                "conveniencePreference": 0.65, "purchaseFrequency": 0.40, "switchingTendency": 0.25,
                "customerLoyalty": 0.82,
            },
        },
    ]

    offer_type = str(p.get("offerType") or "Bundling")
    discount_pct = min(70.0, max(0.0, to_float(p.get("discountPct"), 15.0))) / 100.0
    message_clarity = min(10.0, max(1.0, to_float(p.get("messageClarity"), 7.5))) / 10.0
    urgency_level = min(10.0, max(1.0, to_float(p.get("urgencyLevel"), 6.5))) / 10.0
    has_guarantee = bool(p.get("hasGuarantee", True))
    price_tier_pressure = min(10.0, max(1.0, to_float(p.get("priceLevelIndex"), 5.5))) / 10.0

    offer_profiles = {
        "Discount": {"promoBoost": 1.25, "riskMit": 0.05, "trustFactor": 0.88, "marginDrag": 0.22},
        "Bundling": {"promoBoost": 1.05, "riskMit": 0.12, "trustFactor": 1.04, "marginDrag": 0.10},
        "Free Trial": {"promoBoost": 1.10, "riskMit": 0.28, "trustFactor": 1.08, "marginDrag": 0.08},
        "Bonus": {"promoBoost": 1.08, "riskMit": 0.10, "trustFactor": 1.02, "marginDrag": 0.09},
        "Guarantee": {"promoBoost": 0.85, "riskMit": 0.35, "trustFactor": 1.15, "marginDrag": 0.04},
        "Subscription": {"promoBoost": 0.90, "riskMit": 0.18, "trustFactor": 1.00, "marginDrag": 0.05},
        "Tiered Pricing": {"promoBoost": 0.95, "riskMit": 0.14, "trustFactor": 1.06, "marginDrag": 0.06},
        "Limited-Time Offer": {"promoBoost": 1.20, "riskMit": 0.04, "trustFactor": 0.92, "marginDrag": 0.16},
    }

    def score_persona(bp: Dict[str, Any], prof: Dict[str, float]) -> Dict[str, float]:
        ps = min(1.0, max(0.0, to_float(bp.get("priceSensitivity"), 0.5)))
        qp = min(1.0, max(0.0, to_float(bp.get("qualityPreference"), 0.6)))
        ba = min(1.0, max(0.0, to_float(bp.get("brandAffinity"), 0.5)))
        pr = min(1.0, max(0.0, to_float(bp.get("promotionResponsiveness"), 0.5)))
        pm = min(1.0, max(0.0, to_float(bp.get("purchaseMotivation"), 0.6)))
        risk = min(1.0, max(0.0, to_float(bp.get("perceivedRisk"), 0.5)))
        conv = min(1.0, max(0.0, to_float(bp.get("conveniencePreference"), 0.6)))

        value_fit = (qp * 0.4 + conv * 0.3 + ba * 0.3) * 100.0
        promo_lift = pr * prof["promoBoost"] * (0.4 + discount_pct * 1.4) * 32.0
        price_friction = ps * price_tier_pressure * (1.0 - discount_pct * 0.8) * 35.0
        risk_penalty = max(0.0, risk - prof["riskMit"] - (0.12 if has_guarantee else 0.0)) * 28.0
        clarity_score = message_clarity * 100.0
        urgency_score = (urgency_level * 65.0 + pr * 35.0)
        trust_score = min(100.0, (ba * 45.0 + qp * 35.0 + (20.0 if has_guarantee else 6.0)) * prof["trustFactor"])
        composite = min(
            98.0,
            max(8.0, value_fit * 0.42 + pm * 22.0 + promo_lift + clarity_score * 0.18 - price_friction - risk_penalty),
        )
        return {
            "compositeModelScore": round(composite, 1),
            "clarityScore": round(clarity_score, 1),
            "valueScore": round(min(100.0, max(5.0, value_fit - price_friction * 0.35)), 1),
            "trustScore": round(trust_score, 1),
            "urgencyScore": round(min(100.0, urgency_score), 1),
            "frictionIndex": round(min(100.0, price_friction + risk_penalty), 1),
        }

    sel_prof = offer_profiles.get(offer_type, offer_profiles["Bundling"])
    persona_matrix = []
    for per in personas:
        bp = per.get("behavioralParameters") or {}
        s = score_persona(bp, sel_prof)
        persona_matrix.append({
            "personaName": per.get("name", "Persona"),
            "segment": per.get("segment", "General"),
            **s,
        })

    offer_comparison = []
    for o_name, o_prof in offer_profiles.items():
        scores = [score_persona(per.get("behavioralParameters") or {}, o_prof)["compositeModelScore"] for per in personas]
        avg_s = sum(scores) / max(1, len(scores))
        net_efficiency = avg_s * (1.0 - o_prof["marginDrag"])
        offer_comparison.append({
            "offerType": o_name,
            "avgModelScore": round(avg_s, 1),
            "marginEfficiencyScore": round(net_efficiency, 1),
            "marginDragPct": round(o_prof["marginDrag"] * 100.0, 1),
        })
    offer_comparison.sort(key=lambda x: x["marginEfficiencyScore"], reverse=True)

    avg_comp = sum(r["compositeModelScore"] for r in persona_matrix) / max(1, len(persona_matrix))
    avg_trust = sum(r["trustScore"] for r in persona_matrix) / max(1, len(persona_matrix))
    avg_friction = sum(r["frictionIndex"] for r in persona_matrix) / max(1, len(persona_matrix))

    return {
        "calculatorId": "war_room_offer_eval",
        "epistemicType": "simulation",
        "summaryMetrics": [
            {"label": "Skor Model Respon Rata-Rata", "value": round(avg_comp, 1), "format": "number"},
            {"label": "Skor Trust Penawaran", "value": round(avg_trust, 1), "format": "number"},
            {"label": "Indeks Friksi & Keberatan", "value": round(avg_friction, 1), "format": "number"},
            {"label": "Jumlah Persona Teruji", "value": len(persona_matrix), "format": "number"},
        ],
        "breakdown": {
            "selectedOfferType": offer_type,
            "personaMatrix": persona_matrix,
            "offerComparison": offer_comparison,
            "topMarginEfficientOffer": offer_comparison[0]["offerType"] if offer_comparison else offer_type,
        },
        "formulas": [
            "Composite Model Score (0-100) = 0.42·ValueFit + 22·Motivation + PromoLift + 0.18·Clarity - PriceFriction - RiskPenalty",
            "Margin Efficiency Score = Avg Model Score × (1 - Offer Margin Drag)",
        ],
        "explicitAssumptions": [
            "CATATAN EPISTEMIK: Skor 0-100 adalah indeks respons model simulasi berbobot, BUKAN probabilitas pembelian empiris di pasar nyata.",
            f"Uji penawaran aktif: {offer_type} (Diskon {discount_pct*100:.0f}%, Garansi: {'Ya' if has_guarantee else 'Tidak'}).",
        ],
    }


def calc_competitive_scenario_impact(p: Dict[str, Any]) -> Dict[str, Any]:
    base_rev = max(0.0, to_float(p.get("currentMonthlyRevenue"), 250000000.0))
    gross_margin = min(95.0, max(5.0, to_float(p.get("grossMarginPct"), 65.0))) / 100.0
    brand_strength = min(10.0, max(1.0, to_float(p.get("brandStrengthScore"), 7.0))) / 10.0
    comp_price_cut_pct = min(60.0, max(0.0, to_float(p.get("competitorPriceCutPct"), 15.0))) / 100.0
    comp_promo_intensity = min(10.0, max(1.0, to_float(p.get("competitorPromoIntensity"), 7.0))) / 10.0
    scenario_type = str(p.get("scenarioType") or "Competitor Price War")

    scenarios_catalog = [
        ("Competitor Price War", 0.18, 0.14, 0.20),
        ("Competitor Launches Aggressive Promo", 0.12, 0.08, 0.14),
        ("New Low-Cost Entrant", 0.15, 0.10, 0.18),
        ("Competitor Launches Similar Product", 0.14, 0.06, 0.15),
        ("Competitor Viral Campaign", 0.10, 0.04, 0.10),
        ("Competitor Improves Quality", 0.13, 0.05, 0.16),
        ("Competitor Expands Distribution", 0.11, 0.04, 0.12),
        ("Competitor Rebrands Premium", 0.07, -0.02, 0.08),
        ("Industry Commoditization", 0.20, 0.16, 0.22),
        ("Economic Slowdown", 0.22, 0.12, 0.19),
    ]

    defense_shield = brand_strength * 0.45
    shock_factor = (comp_price_cut_pct * 0.6 + comp_promo_intensity * 0.4)
    scenario_matrix = []
    for name, rev_base_hit, margin_hit, churn_risk in scenarios_catalog:
        eff_rev_loss_pct = max(0.02, rev_base_hit * (0.7 + shock_factor) * (1.0 - defense_shield))
        eff_margin_pts = max(-0.02, margin_hit * (0.75 + comp_price_cut_pct))
        projected_rev = base_rev * (1.0 - eff_rev_loss_pct)
        projected_gp = projected_rev * max(0.05, gross_margin - eff_margin_pts)
        base_gp = base_rev * gross_margin
        scenario_matrix.append({
            "scenario": name,
            "revenueAtRiskPct": round(eff_rev_loss_pct * 100.0, 1),
            "projectedRevenue": round(projected_rev, 2),
            "grossProfitDelta": round(projected_gp - base_gp, 2),
            "churnPressurePct": round(max(1.0, churn_risk * (1.0 - defense_shield) * 100.0), 1),
        })

    strategies = [
        ("Maintain Price & Emphasize ROI", 0.0, 0.02, 0.72),
        ("Match Competitor Price Cut", -comp_price_cut_pct, 0.05, 0.48),
        ("Targeted Retention Promotion", -0.05, 0.06, 0.76),
        ("Increase Product Differentiation", 0.02, 0.01, 0.85),
        ("Value-Added Bundling", 0.0, 0.07, 0.88),
        ("Premium Repositioning", 0.08, -0.02, 0.79),
        ("Loyalty & Switching-Cost Program", -0.02, 0.08, 0.84),
        ("Niche Segment Focus", 0.03, 0.04, 0.81),
        ("Operational Efficiency & CAC Cap", 0.0, 0.01, 0.74),
    ]
    ranked_responses = []
    for s_name, price_adj, vol_recov, resilience in strategies:
        new_margin = max(0.02, gross_margin + price_adj)
        recov_rev = base_rev * (1.0 - max(0.0, 0.14 - vol_recov) * (1.0 - defense_shield))
        est_gp = recov_rev * new_margin
        ranked_responses.append({
            "strategy": s_name,
            "projectedGrossProfit": round(est_gp, 2),
            "marginPct": round(new_margin * 100.0, 1),
            "strategicResilienceScore": round(resilience * 100.0, 1),
        })
    ranked_responses.sort(key=lambda x: x["projectedGrossProfit"], reverse=True)

    active_row = next((r for r in scenario_matrix if r["scenario"] == scenario_type), scenario_matrix[0])
    return {
        "calculatorId": "competitive_scenario_impact",
        "epistemicType": "simulation",
        "summaryMetrics": [
            {"label": "Revenue Terpapar Risiko", "value": active_row["revenueAtRiskPct"], "format": "percent"},
            {"label": "Dampak Gross Profit Skenario", "value": active_row["grossProfitDelta"], "format": "currency"},
            {"label": "Tekanan Churn Pelanggan", "value": active_row["churnPressurePct"], "format": "percent"},
            {"label": "Strategi Terbaik (GP)", "value": ranked_responses[0]["projectedGrossProfit"], "format": "currency"},
        ],
        "breakdown": {
            "activeScenario": active_row,
            "tenScenariosImpact": scenario_matrix,
            "rankedResponseStrategies": ranked_responses,
            "recommendedStrategy": ranked_responses[0]["strategy"],
        },
        "formulas": [
            "Effective Revenue Exposure = BaseShock × ShockMultiplier × (1 - BrandDefenseShield)",
            "Response Gross Profit = Recovered Revenue × Adjusted Gross Margin",
        ],
        "explicitAssumptions": [
            f"Baseline revenue: {base_rev:,.0f}, Gross margin: {gross_margin*100:.1f}%, Brand defense index: {brand_strength*10:.1f}/10",
            "Simulasi menguji 10 skenario tekanan kompetitif terhadap 9 opsi strategi respons.",
        ],
    }


def calc_what_if_sensitivity(p: Dict[str, Any]) -> Dict[str, Any]:
    traffic = max(100.0, to_float(p.get("monthlyTraffic"), 25000.0))
    cvr = min(0.50, max(0.001, to_float(p.get("conversionRatePct"), 2.5) / 100.0))
    aov = max(1000.0, to_float(p.get("averageOrderValue"), 1200000.0))
    margin = min(0.95, max(0.05, to_float(p.get("grossMarginPct"), 68.0) / 100.0))
    budget = max(1000.0, to_float(p.get("monthlyBudget"), 60000000.0))
    fixed_cost = max(0.0, to_float(p.get("fixedCostMonthly"), 40000000.0))
    repeat_freq = max(1.0, to_float(p.get("purchaseFrequency"), 2.2))
    lifespan_yrs = max(0.5, to_float(p.get("lifespanYears"), 2.0))
    retention_rate = min(0.96, max(0.20, to_float(p.get("annualRetentionPct"), 72.0) / 100.0))
    discount_rate = min(0.30, max(0.05, to_float(p.get("discountRatePct"), 12.0) / 100.0))
    new_cust_share = min(1.0, max(0.2, to_float(p.get("newCustomerSharePct"), 75.0) / 100.0))

    def eval_model(tr: float, cv: float, av: float, mg: float, bg: float) -> Dict[str, float]:
        orders = tr * cv
        rev = orders * av
        gp = rev * mg
        net_profit = gp - bg - fixed_cost
        new_cust = max(1.0, orders * new_cust_share)
        cac = safe_div(bg, new_cust)
        hist_clv = av * repeat_freq * mg
        contrib_clv = (av * mg * repeat_freq * lifespan_yrs) - cac
        pred_clv = av * mg * safe_div(retention_rate, 1.0 + discount_rate - retention_rate)
        return {
            "orders": orders, "revenue": rev, "grossProfit": gp, "netProfit": net_profit,
            "cac": cac, "historicalClv": hist_clv, "contributionClv": contrib_clv, "predictiveClv": pred_clv,
        }

    base = eval_model(traffic, cvr, aov, margin, budget)

    # Diminishing returns sweep (-20% to +20% budget)
    budget_curve = []
    for delta_pct in range(-20, 25, 5):
        mult = 1.0 + delta_pct / 100.0
        eff_traffic = traffic * (mult ** 0.62)
        res = eval_model(eff_traffic, cvr, aov, margin, budget * mult)
        budget_curve.append({
            "budgetDeltaPct": delta_pct,
            "budget": round(budget * mult, 2),
            "projectedRevenue": round(res["revenue"], 2),
            "projectedNetProfit": round(res["netProfit"], 2),
            "cac": round(res["cac"], 2),
        })

    # One-way Tornado Sensitivity (±15%)
    vars_spec = [
        ("Conversion Rate (CVR)", lambda f: eval_model(traffic, cvr * f, aov, margin, budget)["netProfit"]),
        ("Average Order Value (AOV)", lambda f: eval_model(traffic, cvr, aov * f, margin, budget)["netProfit"]),
        ("Gross Margin %", lambda f: eval_model(traffic, cvr, aov, min(0.95, margin * f), budget)["netProfit"]),
        ("Monthly Traffic", lambda f: eval_model(traffic * f, cvr, aov, margin, budget)["netProfit"]),
        ("Marketing Budget (w/ Diminishing)", lambda f: eval_model(traffic * (f ** 0.62), cvr, aov, margin, budget * f)["netProfit"]),
    ]
    tornado = []
    for v_name, fn in vars_spec:
        low_p = fn(0.85)
        high_p = fn(1.15)
        tornado.append({
            "variable": v_name,
            "lowProfit": round(low_p, 2),
            "highProfit": round(high_p, 2),
            "swing": round(abs(high_p - low_p), 2),
            "lowDelta": round(low_p - base["netProfit"], 2),
            "highDelta": round(high_p - base["netProfit"], 2),
        })
    tornado.sort(key=lambda x: x["swing"], reverse=True)

    # Seeded Monte Carlo (N=400, seed=42)
    rng = random.Random(42)
    mc_profits = []
    mc_revs = []
    for _ in range(400):
        t_s = traffic * max(0.6, rng.gauss(1.0, 0.12))
        c_s = cvr * max(0.6, rng.gauss(1.0, 0.10))
        a_s = aov * max(0.7, rng.gauss(1.0, 0.08))
        r_s = eval_model(t_s, c_s, a_s, margin, budget)
        mc_profits.append(r_s["netProfit"])
        mc_revs.append(r_s["revenue"])
    mc_profits.sort()
    mc_revs.sort()

    return {
        "calculatorId": "what_if_sensitivity",
        "epistemicType": "simulation",
        "summaryMetrics": [
            {"label": "Proyeksi Revenue (Base)", "value": round(base["revenue"], 2), "format": "currency"},
            {"label": "Net Profit (P50 Monte Carlo)", "value": round(mc_profits[200], 2), "format": "currency"},
            {"label": "CAC Simulasi", "value": round(base["cac"], 2), "format": "currency"},
            {"label": "Contribution CLV", "value": round(base["contributionClv"], 2), "format": "currency"},
        ],
        "breakdown": {
            "base": {k: round(v, 2) for k, v in base.items()},
            "budgetDiminishingCurve": budget_curve,
            "tornadoSensitivity": tornado,
            "monteCarlo": {
                "trials": 400,
                "seed": 42,
                "profitP10": round(mc_profits[40], 2),
                "profitP50": round(mc_profits[200], 2),
                "profitP90": round(mc_profits[360], 2),
                "revenueP10": round(mc_revs[40], 2),
                "revenueP50": round(mc_revs[200], 2),
                "revenueP90": round(mc_revs[360], 2),
                "positiveProfitProbabilityPct": round(sum(1 for x in mc_profits if x > 0) / 4.0, 1),
            },
        },
        "formulas": [
            "Revenue = Traffic × CVR × AOV | Orders = Traffic × CVR | CAC = Budget / New Customers",
            "Contribution CLV = (AOV × Margin × Freq × Lifespan) - CAC | Predictive CLV = AOV × Margin × [r / (1 + d - r)]",
            "Diminishing Returns: Traffic_new = Traffic_base × (Budget_mult ^ 0.62)",
        ],
        "explicitAssumptions": [
            "Elastisitas trafik terhadap anggaran mengikuti eksponen konkaf 0.62 (diminishing returns).",
            "Monte Carlo menggunakan 400 simulasi deterministik (seed=42) dengan variasi ±12% traffic, ±10% CVR, ±8% AOV.",
        ],
    }


def calc_mcda_decision_scoring(p: Dict[str, Any]) -> Dict[str, Any]:
    criteria = p.get("criteria") or [
        {"id": "c1", "label": "Revenue Impact", "weight": 30, "isCostCriterion": False},
        {"id": "c2", "label": "Implementation Cost", "weight": 20, "isCostCriterion": True},
        {"id": "c3", "label": "Execution Speed", "weight": 25, "isCostCriterion": False},
        {"id": "c4", "label": "Strategic Alignment", "weight": 25, "isCostCriterion": False},
    ]
    alternatives = p.get("alternatives") or [
        {"id": "a1", "title": "Opsi A: Optimasi Funnel & Retention", "scores": {"c1": 8, "c2": 3, "c3": 9, "c4": 9}},
        {"id": "a2", "title": "Opsi B: Ekspansi Paid Acquisition Agresif", "scores": {"c1": 9, "c2": 8, "c3": 7, "c4": 7}},
        {"id": "a3", "title": "Opsi C: Bundling Produk & Upsell B2B", "scores": {"c1": 7, "c2": 4, "c3": 8, "c4": 8}},
    ]

    total_w = sum(max(0.0, to_float(c.get("weight"), 0.0)) for c in criteria) or 100.0
    scored = []
    for alt in alternatives:
        raw_scores = alt.get("scores") or {}
        weighted_sum = 0.0
        crit_details = []
        for c in criteria:
            cid = str(c.get("id"))
            w_norm = max(0.0, to_float(c.get("weight"), 0.0)) / total_w
            val = min(10.0, max(1.0, to_float(raw_scores.get(cid), 5.0)))
            is_cost = bool(c.get("isCostCriterion", False))
            # Cost criterion: lower score (1) is better -> inverted to 11 - val
            norm_val = (11.0 - val) if is_cost else val
            contrib = norm_val * w_norm * 10.0
            weighted_sum += contrib
            crit_details.append({
                "criterion": c.get("label", cid),
                "rawScore": val,
                "effectiveScore": norm_val,
                "isCost": is_cost,
                "weightedContribution": round(contrib, 2),
            })
        scored.append({
            "id": alt.get("id"),
            "title": alt.get("title", "Alternative"),
            "weightedScore": round(weighted_sum, 2),
            "criteriaBreakdown": crit_details,
        })

    scored.sort(key=lambda x: x["weightedScore"], reverse=True)
    margin = round(scored[0]["weightedScore"] - scored[1]["weightedScore"], 2) if len(scored) >= 2 else 0.0

    return {
        "calculatorId": "mcda_decision_scoring",
        "epistemicType": "simulation",
        "summaryMetrics": [
            {"label": "Skor Alternatif Tertinggi", "value": scored[0]["weightedScore"] if scored else 0, "format": "number"},
            {"label": "Margin Keunggulan vs #2", "value": margin, "format": "number"},
            {"label": "Total Alternatif Dinilai", "value": len(scored), "format": "number"},
            {"label": "Total Bobot Kriteria", "value": round(total_w, 0), "format": "percent"},
        ],
        "breakdown": {
            "rankedAlternatives": scored,
            "recommendedAlternativeId": scored[0]["id"] if scored else None,
            "recommendedAlternativeTitle": scored[0]["title"] if scored else "-",
            "winnerMargin": margin,
        },
        "formulas": [
            "Benefit Criterion Effective Score = Raw (1..10) | Cost Criterion Effective Score = 11 - Raw",
            "MCDA Score (0-100) = Σ [EffectiveScore × (Weight / TotalWeight) × 10]",
        ],
        "explicitAssumptions": [
            "Kriteria biaya (Cost Criterion) secara otomatis diinversi sehingga biaya lebih rendah menghasilkan nilai MCDA lebih tinggi.",
        ],
    }


def calc_digital_twin_sim(p: Dict[str, Any]) -> Dict[str, Any]:
    traffic = max(100.0, to_float(p.get("monthlyTraffic"), 30000.0))
    lead_rate = min(0.5, max(0.002, to_float(p.get("leadConversionPct"), 5.0) / 100.0))
    mql_to_cust = min(0.8, max(0.01, to_float(p.get("mqlToCustomerPct"), 22.0) / 100.0))
    aov = max(1000.0, to_float(p.get("aov"), 1200000.0))
    margin = min(0.95, max(0.05, to_float(p.get("grossMarginPct"), 70.0) / 100.0))
    budget = max(1000.0, to_float(p.get("monthlyBudget"), 55000000.0))
    churn_pct = min(0.5, max(0.005, to_float(p.get("monthlyChurnPct"), 4.0) / 100.0))
    growth_shock = to_float(p.get("trafficShockPct"), 10.0) / 100.0
    cvr_shock = to_float(p.get("cvrShockPct"), 5.0) / 100.0
    actual_rev_observed = max(0.0, to_float(p.get("actualMonthlyRevenueObserved"), 0.0))

    series = []
    cum_rev = 0.0
    cum_gp = 0.0
    active_base = max(10.0, traffic * lead_rate * mql_to_cust * 3.0)
    for m in range(1, 7):
        t_m = traffic * (1.0 + growth_shock) * ((1.03) ** (m - 1))
        leads = t_m * lead_rate
        new_cust = leads * mql_to_cust * (1.0 + cvr_shock)
        active_base = active_base * (1.0 - churn_pct) + new_cust
        rev_m = new_cust * aov + (active_base - new_cust) * aov * 0.35
        gp_m = rev_m * margin
        cum_rev += rev_m
        cum_gp += gp_m
        series.append({
            "month": m,
            "traffic": round(t_m, 0),
            "leads": round(leads, 0),
            "newCustomers": round(new_cust, 0),
            "projectedRevenue": round(rev_m, 2),
            "projectedGrossProfit": round(gp_m, 2),
            "cac": round(safe_div(budget, new_cust), 2),
        })

    m1 = series[0]
    cal_variance_pct = (
        safe_div(actual_rev_observed - m1["projectedRevenue"], actual_rev_observed) * 100.0
        if actual_rev_observed > 0
        else 0.0
    )
    mape_pct = abs(cal_variance_pct) if actual_rev_observed > 0 else 0.0
    romi = safe_div(cum_gp - budget * 6.0, budget * 6.0) * 100.0

    return {
        "calculatorId": "digital_twin_sim",
        "epistemicType": "forecast",
        "summaryMetrics": [
            {"label": "Proyeksi Revenue 6 Bulan", "value": round(cum_rev, 2), "format": "currency"},
            {"label": "Proyeksi Gross Profit 6 Bln", "value": round(cum_gp, 2), "format": "currency"},
            {"label": "ROMI Proyeksi 6 Bulan", "value": round(romi, 1), "format": "percent"},
            {"label": "MAPE Kalibrasi vs Aktual", "value": round(mape_pct, 2), "format": "percent"},
        ],
        "breakdown": {
            "monthlyProjection": series,
            "calibration": {
                "observedActualRevenue": round(actual_rev_observed, 2),
                "predictedMonth1Revenue": m1["projectedRevenue"],
                "variancePct": round(cal_variance_pct, 2),
                "mapePct": round(mape_pct, 2),
                "calibrationStatus": (
                    "Belum Ada Data Aktual" if actual_rev_observed <= 0
                    else "Terkalibrasi Baik (<10% MAPE)" if mape_pct < 10.0
                    else "Perlu Re-Kalibrasi (>=10% MAPE)"
                ),
            },
        },
        "formulas": [
            "Leads(t) = Traffic(t) × LeadRate | NewCustomers(t) = Leads(t) × MQL_Conv × (1 + CVR_Shock)",
            "MAPE = |Actual - Predicted| / Actual × 100%",
        ],
        "explicitAssumptions": [
            f"Retensi berulang berkontribusi 35% AOV/bulan dari basis pelanggan aktif (churn {churn_pct*100:.1f}%/bln).",
            "Output adalah proyeksi model Digital Twin, terpisah dari data aktual historis.",
        ],
    }


def calc_premortem_risk_matrix(p: Dict[str, Any]) -> Dict[str, Any]:
    readiness = p.get("readiness") or {
        "objectiveClarity": 85, "audienceFit": 78, "valueProposition": 82,
        "channelReadiness": 72, "creativeMessaging": 75, "budgetSufficiency": 68,
        "measurementTracking": 70,
    }
    risks = p.get("risks") or [
        {"title": "CAC melebihi unit economics akibat kompetisi bid", "category": "Budget", "likelihood": 4, "impact": 4},
        {"title": "Landing page gagal mengonversi segmen ICP utama", "category": "Conversion", "likelihood": 3, "impact": 5},
        {"title": "Pesan kampanye kurang membedakan dari kompetitor", "category": "Messaging", "likelihood": 3, "impact": 4},
        {"title": "Tracking atribusi & event pixel belum terverifikasi", "category": "Operational", "likelihood": 2, "impact": 4},
    ]

    dim_values = [min(100.0, max(0.0, to_float(v, 70.0))) for v in readiness.values()]
    readiness_score = sum(dim_values) / max(1, len(dim_values))

    scored_risks = []
    max_risk_score = 0
    for r in risks:
        lk = int(min(5, max(1, to_float(r.get("likelihood"), 3))))
        imp = int(min(5, max(1, to_float(r.get("impact"), 3))))
        score = lk * imp
        max_risk_score = max(max_risk_score, score)
        level = "Critical" if score >= 16 else "High" if score >= 10 else "Medium" if score >= 5 else "Low"
        scored_risks.append({
            "title": r.get("title", "Risk"),
            "category": r.get("category", "Strategy"),
            "likelihood": lk,
            "impact": imp,
            "riskScore": score,
            "severityLevel": level,
        })
    scored_risks.sort(key=lambda x: x["riskScore"], reverse=True)

    if readiness_score >= 85 and max_risk_score <= 12:
        gate = "Ready to Launch"
    elif readiness_score >= 70 and max_risk_score <= 16:
        gate = "Ready with Conditions"
    elif readiness_score >= 50:
        gate = "Needs Revision"
    else:
        gate = "High Risk"

    return {
        "calculatorId": "premortem_risk_matrix",
        "epistemicType": "simulation",
        "summaryMetrics": [
            {"label": "Campaign Readiness Score", "value": round(readiness_score, 1), "format": "percent"},
            {"label": "Skor Risiko Tertinggi (Max 25)", "value": max_risk_score, "format": "number"},
            {"label": "Total Risiko Kritis/Tinggi", "value": sum(1 for r in scored_risks if r["riskScore"] >= 10), "format": "number"},
            {"label": "Dimensi Kesiapan Dinilai", "value": len(dim_values), "format": "number"},
        ],
        "breakdown": {
            "readinessDimensions": readiness,
            "readinessScorePct": round(readiness_score, 1),
            "riskMatrix": scored_risks,
            "launchRecommendation": gate,
        },
        "formulas": [
            "Risk Score (1-25) = Likelihood (1-5) × Impact (1-5)",
            "Campaign Readiness = Rata-rata 7 Dimensi Kesiapan (0-100%)",
        ],
        "explicitAssumptions": [
            f"Keputusan Gate Pra-Peluncuran: {gate}",
            "Skor risiko >= 16 (Critical) mewajibkan mitigasi sebelum alokasi anggaran penuh.",
        ],
    }


def calc_whitespace_opportunity_score(p: Dict[str, Any]) -> Dict[str, Any]:
    weights = {
        "marketDemand": 0.16,
        "painSeverity": 0.16,
        "competitiveGap": 0.14,
        "revenuePotential": 0.14,
        "profitability": 0.12,
        "businessCapability": 0.10,
        "feasibility": 0.10,
        "strategicFit": 0.08,
    }
    opportunities = p.get("opportunities") or [
        {
            "title": "Paket Automasi Compliance untuk Mid-Market",
            "scores": {
                "marketDemand": 85, "painSeverity": 88, "competitiveGap": 82,
                "revenuePotential": 80, "profitability": 78, "businessCapability": 76,
                "feasibility": 74, "strategicFit": 90,
            },
        }
    ]

    ranked = []
    for opp in opportunities:
        sc = opp.get("scores") or {}
        total = sum(min(100.0, max(0.0, to_float(sc.get(k), 50.0))) * w for k, w in weights.items())
        impact = (to_float(sc.get("marketDemand"), 50) + to_float(sc.get("revenuePotential"), 50) + to_float(sc.get("competitiveGap"), 50)) / 3.0
        feas = (to_float(sc.get("businessCapability"), 50) + to_float(sc.get("feasibility"), 50)) / 2.0
        ranked.append({
            "title": opp.get("title", "Opportunity"),
            "opportunityScore": round(total, 1),
            "impactIndex": round(impact, 1),
            "feasibilityIndex": round(feas, 1),
        })
    ranked.sort(key=lambda x: x["opportunityScore"], reverse=True)

    return {
        "calculatorId": "whitespace_opportunity_score",
        "epistemicType": "simulation",
        "summaryMetrics": [
            {"label": "Opportunity Score Tertinggi", "value": ranked[0]["opportunityScore"] if ranked else 0, "format": "number"},
            {"label": "Indeks Impact Teratas", "value": ranked[0]["impactIndex"] if ranked else 0, "format": "number"},
            {"label": "Indeks Feasibility Teratas", "value": ranked[0]["feasibilityIndex"] if ranked else 0, "format": "number"},
            {"label": "Jumlah Peluang Dinilai", "value": len(ranked), "format": "number"},
        ],
        "breakdown": {
            "rankedOpportunities": ranked,
            "criteriaWeights": weights,
        },
        "formulas": [
            "Opportunity Score = Σ (Kriteria_i × Bobot_i) across 8 strategic dimensions",
        ],
        "explicitAssumptions": [
            "Skor 8 dimensi menggabungkan daya tarik pasar (60%) dan kelayakan kapabilitas internal (40%).",
        ],
    }


def calc_strategy_stress_test(p: Dict[str, Any]) -> Dict[str, Any]:
    base_rev = max(1000.0, to_float(p.get("currentMonthlyRevenue"), 250000000.0))
    margin = min(0.95, max(0.05, to_float(p.get("grossMarginPct"), 68.0) / 100.0))
    budget = max(1000.0, to_float(p.get("monthlyBudget"), 55000000.0))
    fixed_cost = max(0.0, to_float(p.get("fixedCostMonthly"), 45000000.0))
    cash_reserve = max(0.0, to_float(p.get("cashReserve"), 300000000.0))
    current_cac = max(1000.0, to_float(p.get("currentCac"), 650000.0))
    current_aov = max(1000.0, to_float(p.get("averageOrderValue"), 1500000.0))
    channel_concentration = min(100.0, max(10.0, to_float(p.get("topChannelSharePct"), 65.0))) / 100.0

    shocks = [
        ("CAC Naik +40%", 1.0, 1.0, 1.40),
        ("Traffic Organik Turun -35%", 0.78, 1.0, 1.05),
        ("Perang Harga Kompetitor (-25%)", 0.85, 0.82, 1.15),
        ("Conversion Rate Turun -30%", 0.70, 1.0, 1.43),
        ("Churn Pelanggan Naik +50%", 0.82, 1.0, 1.10),
        ("Suspensi Akun Iklan Utama", 1.0 - channel_concentration * 0.65, 1.0, 1.25),
        ("Penurunan Daya Beli Makro", 0.75, 0.95, 1.20),
        ("Kenaikan COGS / Vendor +20%", 0.96, 0.80, 1.05),
        ("Krisis Reputasi / PR Negatif", 0.72, 0.96, 1.35),
        ("Pemotongan Anggaran -40%", 0.76, 1.02, 0.80),
    ]

    base_net = base_rev * margin - budget - fixed_cost
    results = []
    worst_loss = 0.0
    for name, rev_mult, margin_mult, cac_mult in shocks:
        s_rev = base_rev * rev_mult
        s_margin = max(0.05, margin * margin_mult)
        s_net = s_rev * s_margin - budget - fixed_cost
        s_cac = current_cac * cac_mult
        runway = safe_div(cash_reserve, abs(s_net)) if s_net < 0 else 24.0
        worst_loss = min(worst_loss, s_net)
        results.append({
            "scenario": name,
            "projectedRevenue": round(s_rev, 2),
            "netOperatingProxy": round(s_net, 2),
            "stressedCac": round(s_cac, 2),
            "survivalRunwayMonths": round(min(24.0, runway), 1),
            "status": "Survives Profitably" if s_net >= 0 else "Cash Burn Alert",
        })

    profitable_count = sum(1 for r in results if r["netOperatingProxy"] >= 0)
    resilience_dims = {
        "financialResilience": round(min(100.0, max(15.0, (profitable_count / len(results)) * 100.0)), 1),
        "channelResilience": round(min(100.0, max(15.0, (1.0 - channel_concentration * 0.75) * 100.0)), 1),
        "brandResilience": round(min(100.0, max(20.0, margin * 110.0)), 1),
        "operationalResilience": round(min(100.0, max(20.0, safe_div(cash_reserve, max(1.0, budget + fixed_cost)) * 20.0)), 1),
        "customerResilience": round(min(100.0, max(20.0, safe_div(current_aov * margin, current_cac) * 45.0)), 1),
    }
    overall_resilience = sum(resilience_dims.values()) / 5.0
    max_cac_allowed = current_aov * margin

    return {
        "calculatorId": "strategy_stress_test",
        "epistemicType": "simulation",
        "summaryMetrics": [
            {"label": "Strategic Resilience Score", "value": round(overall_resilience, 1), "format": "number"},
            {"label": "Skenario Bertahan Profitabel", "value": profitable_count, "format": "number"},
            {"label": "Batas Maksimum CAC Break-Even", "value": round(max_cac_allowed, 2), "format": "currency"},
            {"label": "Skenario Terburuk (Net/Bln)", "value": round(worst_loss if worst_loss < 0 else base_net, 2), "format": "currency"},
        ],
        "breakdown": {
            "stressScenarios": results,
            "resilienceDimensions": resilience_dims,
            "overallResilienceScore": round(overall_resilience, 1),
            "breakEvenMaxCac": round(max_cac_allowed, 2),
        },
        "formulas": [
            "Net Operating Proxy(s) = Revenue(s) × Margin(s) - Budget - Fixed Cost",
            "Break-Even Max CAC (First Order) = AOV × Gross Margin %",
        ],
        "explicitAssumptions": [
            f"Konsentrasi kanal utama: {channel_concentration*100:.0f}% | Cadangan kas: {cash_reserve:,.0f}",
            f"Dari 10 skenario krisis, {profitable_count} skenario mempertahankan laba operasional positif.",
        ],
    }


def calc_resource_optimizer(p: Dict[str, Any]) -> Dict[str, Any]:
    total_budget = max(0.0, to_float(p.get("totalBudget"), 150000000.0))
    channels = p.get("channels") or [
        {"name": "Google Search", "minSpend": 25000000, "maxSpend": 70000000, "alpha": 1.35, "aov": 1400000},
        {"name": "Meta Ads", "minSpend": 20000000, "maxSpend": 65000000, "alpha": 1.18, "aov": 1150000},
        {"name": "Content & SEO", "minSpend": 15000000, "maxSpend": 45000000, "alpha": 1.10, "aov": 1300000},
        {"name": "KOL & Partnership", "minSpend": 10000000, "maxSpend": 40000000, "alpha": 0.95, "aov": 1100000},
    ]
    team_hours_available = max(1.0, to_float(p.get("teamHoursAvailable"), 320.0))
    required_hours_per_channel = max(0.0, to_float(p.get("requiredHoursPerChannel"), 75.0))

    sum_min = sum(max(0.0, to_float(c.get("minSpend"), 0.0)) for c in channels)
    sum_max = sum(max(0.0, to_float(c.get("maxSpend"), total_budget)) for c in channels)
    total_hours_required = len(channels) * required_hours_per_channel
    workload_utilization_pct = safe_div(total_hours_required, team_hours_available) * 100.0

    # Explicit Feasibility Gate (No silent clamping!)
    if sum_min > total_budget:
        return {
            "calculatorId": "resource_optimizer",
            "epistemicType": "simulation",
            "summaryMetrics": [
                {"label": "Status Optimasi", "value": 0, "format": "number"},
                {"label": "Total Minimum Terkendala", "value": round(sum_min, 2), "format": "currency"},
                {"label": "Anggaran Tersedia", "value": round(total_budget, 2), "format": "currency"},
                {"label": "Utilisasi Beban Tim", "value": round(workload_utilization_pct, 1), "format": "percent"},
            ],
            "breakdown": {
                "feasible": False,
                "infeasibilityReason": f"Total minimum anggaran wajib semua kanal ({sum_min:,.0f}) melebihi total anggaran tersedia ({total_budget:,.0f}). Turunkan minSpend atau naikkan totalBudget.",
                "allocations": [],
                "workloadUtilizationPct": round(workload_utilization_pct, 1),
            },
            "formulas": ["Feasibility Gate: Σ minSpend_i <= TotalBudget <= Σ maxSpend_i"],
            "explicitAssumptions": ["Optimasi terkendala menolak hasil semu apabila batasan min/max tidak layak secara matematis."],
        }

    if total_budget > sum_max:
        return {
            "calculatorId": "resource_optimizer",
            "epistemicType": "simulation",
            "summaryMetrics": [
                {"label": "Status Optimasi", "value": 0, "format": "number"},
                {"label": "Kapasitas Maksimum Kanal", "value": round(sum_max, 2), "format": "currency"},
                {"label": "Anggaran Tersedia", "value": round(total_budget, 2), "format": "currency"},
                {"label": "Utilisasi Beban Tim", "value": round(workload_utilization_pct, 1), "format": "percent"},
            ],
            "breakdown": {
                "feasible": False,
                "infeasibilityReason": f"Total anggaran ({total_budget:,.0f}) melebihi batas kapasitas maksimum seluruh kanal ({sum_max:,.0f}). Naikkan batas maxSpend atau tambah kanal baru.",
                "allocations": [],
                "workloadUtilizationPct": round(workload_utilization_pct, 1),
            },
            "formulas": ["Feasibility Gate: Σ minSpend_i <= TotalBudget <= Σ maxSpend_i"],
            "explicitAssumptions": ["Optimasi terkendala menolak hasil semu apabila anggaran melebihi kapasitas maksimum kanal."],
        }

    # Greedy marginal utility allocation in 200 discrete increments
    allocs = [max(0.0, to_float(c.get("minSpend"), 0.0)) for c in channels]
    maxs = [max(allocs[i], to_float(c.get("maxSpend"), total_budget)) for i, c in enumerate(channels)]
    alphas = [max(0.1, to_float(c.get("alpha"), 1.0)) for c in channels]
    aovs = [max(1000.0, to_float(c.get("aov"), 1000000.0)) for c in channels]

    remaining = total_budget - sum(allocs)
    steps = 200
    step_amt = remaining / steps if steps > 0 else 0.0
    if step_amt > 0:
        for _ in range(steps):
            best_i = -1
            best_mg = -1.0
            for i in range(len(channels)):
                if allocs[i] + step_amt <= maxs[i] + 1e-6:
                    # Marginal gain of concave response alpha * sqrt(spend/1e5)
                    curr = alphas[i] * math.sqrt(max(1.0, allocs[i]) / 100000.0)
                    nxt = alphas[i] * math.sqrt(max(1.0, allocs[i] + step_amt) / 100000.0)
                    mg = nxt - curr
                    if mg > best_mg:
                        best_mg = mg
                        best_i = i
            if best_i >= 0:
                allocs[best_i] += step_amt

    rows = []
    tot_conv = 0.0
    tot_rev = 0.0
    for i, c in enumerate(channels):
        conv = alphas[i] * math.sqrt(max(0.0, allocs[i]) / 100000.0) * 11.0
        rev = conv * aovs[i]
        tot_conv += conv
        tot_rev += rev
        rows.append({
            "channel": c.get("name", f"Channel {i+1}"),
            "allocatedBudget": round(allocs[i], 2),
            "sharePct": round(safe_div(allocs[i], total_budget) * 100.0, 1),
            "projectedConversions": round(conv, 0),
            "projectedRevenue": round(rev, 2),
            "projectedRoas": round(safe_div(rev, allocs[i]), 2),
        })

    return {
        "calculatorId": "resource_optimizer",
        "epistemicType": "simulation",
        "summaryMetrics": [
            {"label": "Total Anggaran Teroptimasi", "value": round(total_budget, 2), "format": "currency"},
            {"label": "Proyeksi Total Konversi", "value": round(tot_conv, 0), "format": "number"},
            {"label": "Proyeksi Blended ROAS", "value": round(safe_div(tot_rev, total_budget), 2), "format": "ratio"},
            {"label": "Utilisasi Jam Kerja Tim", "value": round(workload_utilization_pct, 1), "format": "percent"},
        ],
        "breakdown": {
            "feasible": True,
            "infeasibilityReason": None,
            "allocations": rows,
            "workload": {
                "availableHours": team_hours_available,
                "requiredHours": total_hours_required,
                "utilizationPct": round(workload_utilization_pct, 1),
                "capacityAlert": "Overcapacity (>100%)" if workload_utilization_pct > 100.0 else "Seimbang",
            },
        },
        "formulas": [
            "Maximize Σ α_i · √(Spend_i / 100,000) subject to minSpend_i <= Spend_i <= maxSpend_i and Σ Spend_i = TotalBudget",
        ],
        "explicitAssumptions": [
            "Optimasi dijalankan dengan solver marginal-utility konkaf dan batas min/max per kanal.",
            f"Beban kapasitas tim: {total_hours_required:.0f} jam dari {team_hours_available:.0f} jam tersedia.",
        ],
    }


def _compute_auc_trapezoid(pairs: List[tuple]) -> float:
    # pairs: list of (x, y) sorted ascending by x
    area = 0.0
    for i in range(1, len(pairs)):
        dx = pairs[i][0] - pairs[i - 1][0]
        area += dx * (pairs[i][1] + pairs[i - 1][1]) * 0.5
    return area


def calc_customer_ml_pipeline(p: Dict[str, Any]) -> Dict[str, Any]:
    rows = p.get("rows") or []
    target_key = str(p.get("targetColumn") or "churned")
    feature_keys = p.get("featureColumns") or [
        "recencyDays", "frequencyCount", "monetaryTotal", "tenureMonths", "supportTickets", "discountUsagePct"
    ]

    # Strict Data Readiness Gate
    clean_rows = []
    for r in rows:
        if not isinstance(r, dict):
            continue
        raw_y = r.get(target_key)
        if raw_y is None:
            continue
        y_val = 1 if (raw_y in (1, "1", True, "true", "yes", "Yes", "churn", "Churn")) else 0
        feats = [to_float(r.get(fk), 0.0) for fk in feature_keys]
        clean_rows.append({"customerId": str(r.get("customerId") or f"CUST-{len(clean_rows)+1}"), "x": feats, "y": y_val})

    n_total = len(clean_rows)
    pos_count = sum(r["y"] for r in clean_rows)
    neg_count = n_total - pos_count

    if n_total < 30 or pos_count < 4 or neg_count < 4:
        return {
            "calculatorId": "customer_ml_pipeline",
            "epistemicType": "prediction",
            "summaryMetrics": [
                {"label": "Jumlah Baris Valid", "value": n_total, "format": "number"},
                {"label": "Sampel Positif (Kelas 1)", "value": pos_count, "format": "number"},
                {"label": "Sampel Negatif (Kelas 0)", "value": neg_count, "format": "number"},
                {"label": "Minimum Baris Dibutuhkan", "value": 30, "format": "number"},
            ],
            "breakdown": {
                "dataReadinessStatus": "Insufficient Data",
                "trained": False,
                "reason": (
                    f"Data Readiness Gate tidak terpenuhi: tersedia {n_total} baris (min 30 baris), "
                    f"kelas positif={pos_count} (min 4), kelas negatif={neg_count} (min 4). "
                    "Sistem menolak memalsukan akurasi ML atau ROC-AUC tanpa dataset memadai."
                ),
                "datasetRows": n_total,
                "positiveRatePct": round(safe_div(pos_count, n_total) * 100.0, 2),
                "evaluationMetrics": {
                    "precision": 0.0, "recall": 0.0, "f1Score": 0.0, "rocAuc": 0.0,
                    "prAuc": 0.0, "calibrationBrier": 0.0, "mae": 0.0, "rmse": 0.0,
                    "confusionMatrix": {"tp": 0, "fp": 0, "tn": 0, "fn": 0},
                },
                "topFeatures": [],
                "scoredCustomers": [],
            },
            "formulas": ["Data Readiness Gate: N >= 30, min_class_count >= 4"],
            "explicitAssumptions": [
                "Unggah minimal 30 baris data historis transaksi/pelanggan berlabel untuk melatih Logistic Regression.",
            ],
        }

    # Ordered/temporal 70/30 split (avoid leakage)
    split_idx = max(20, int(n_total * 0.70))
    train_rows = clean_rows[:split_idx]
    val_rows = clean_rows[split_idx:]
    # Ensure validation has both classes; if ordered sequence was mono-class at tail, deterministic stride split
    if sum(r["y"] for r in val_rows) == 0 or sum(r["y"] for r in val_rows) == len(val_rows):
        train_rows = [r for idx, r in enumerate(clean_rows) if idx % 3 != 2]
        val_rows = [r for idx, r in enumerate(clean_rows) if idx % 3 == 2]

    n_feats = len(feature_keys)
    means = []
    stds = []
    for j in range(n_feats):
        col = [r["x"][j] for r in train_rows]
        m = sum(col) / len(col)
        var = sum((v - m) ** 2 for v in col) / max(1, len(col))
        s = math.sqrt(var) if var > 1e-9 else 1.0
        means.append(m)
        stds.append(s)

    def scale(vec: List[float]) -> List[float]:
        return [(vec[j] - means[j]) / stds[j] for j in range(n_feats)]

    # Logistic Regression gradient descent with L2 regularization
    weights = [0.0] * n_feats
    bias = 0.0
    lr = 0.15
    l2 = 0.01
    n_tr = float(len(train_rows))

    for _ in range(350):
        grad_w = [0.0] * n_feats
        grad_b = 0.0
        for r in train_rows:
            sx = scale(r["x"])
            z = bias + sum(weights[j] * sx[j] for j in range(n_feats))
            z = max(-20.0, min(20.0, z))
            pred = 1.0 / (1.0 + math.exp(-z))
            err = pred - r["y"]
            grad_b += err
            for j in range(n_feats):
                grad_w[j] += err * sx[j]
        bias -= lr * (grad_b / n_tr)
        for j in range(n_feats):
            weights[j] -= lr * ((grad_w[j] / n_tr) + l2 * weights[j])

    def predict_prob(raw_x: List[float]) -> float:
        sx = scale(raw_x)
        z = max(-20.0, min(20.0, bias + sum(weights[j] * sx[j] for j in range(n_feats))))
        return 1.0 / (1.0 + math.exp(-z))

    val_scored = [(predict_prob(r["x"]), r["y"]) for r in val_rows]
    tp = sum(1 for pr, y in val_scored if pr >= 0.5 and y == 1)
    fp = sum(1 for pr, y in val_scored if pr >= 0.5 and y == 0)
    tn = sum(1 for pr, y in val_scored if pr < 0.5 and y == 0)
    fn = sum(1 for pr, y in val_scored if pr < 0.5 and y == 1)

    precision = safe_div(tp, tp + fp)
    recall = safe_div(tp, tp + fn)
    f1 = safe_div(2.0 * precision * recall, precision + recall)
    brier = sum((pr - y) ** 2 for pr, y in val_scored) / len(val_scored)
    mae = sum(abs(pr - y) for pr, y in val_scored) / len(val_scored)
    rmse = math.sqrt(brier)

    # Exact ROC-AUC & PR-AUC over sorted thresholds
    val_desc = sorted(val_scored, key=lambda t: t[0], reverse=True)
    tot_pos = max(1, sum(y for _, y in val_desc))
    tot_neg = max(1, len(val_desc) - tot_pos)
    roc_pts = [(0.0, 0.0)]
    pr_pts = [(0.0, 1.0)]
    c_tp = 0
    c_fp = 0
    for _, y in val_desc:
        if y == 1:
            c_tp += 1
        else:
            c_fp += 1
        tpr = c_tp / tot_pos
        fpr = c_fp / tot_neg
        prec_t = c_tp / (c_tp + c_fp)
        roc_pts.append((fpr, tpr))
        pr_pts.append((tpr, prec_t))
    roc_pts.append((1.0, 1.0))
    roc_auc = _compute_auc_trapezoid(roc_pts)
    pr_auc = _compute_auc_trapezoid(pr_pts)

    top_features = sorted(
        [{"feature": feature_keys[j], "weight": round(weights[j], 4)} for j in range(n_feats)],
        key=lambda f: abs(f["weight"]),
        reverse=True,
    )

    all_preds = []
    high_risk = 0
    med_risk = 0
    low_risk = 0
    for r in clean_rows:
        pr = predict_prob(r["x"])
        tier = "High" if pr >= 0.65 else "Medium" if pr >= 0.35 else "Low"
        if tier == "High":
            high_risk += 1
        elif tier == "Medium":
            med_risk += 1
        else:
            low_risk += 1
        all_preds.append({
            "customerId": r["customerId"],
            "probability": round(pr, 4),
            "riskTier": tier,
            "actualLabel": r["y"],
        })
    all_preds.sort(key=lambda x: x["probability"], reverse=True)

    return {
        "calculatorId": "customer_ml_pipeline",
        "epistemicType": "prediction",
        "summaryMetrics": [
            {"label": "ROC-AUC Validasi", "value": round(roc_auc, 3), "format": "ratio"},
            {"label": "F1-Score Validasi", "value": round(f1, 3), "format": "ratio"},
            {"label": "PR-AUC Validasi", "value": round(pr_auc, 3), "format": "ratio"},
            {"label": "Kalibrasi Brier Score", "value": round(brier, 4), "format": "ratio"},
        ],
        "breakdown": {
            "dataReadinessStatus": "Ready",
            "trained": True,
            "datasetRows": n_total,
            "trainRows": len(train_rows),
            "validationRows": len(val_rows),
            "positiveRatePct": round(safe_div(pos_count, n_total) * 100.0, 2),
            "evaluationMetrics": {
                "precision": round(precision, 4),
                "recall": round(recall, 4),
                "f1Score": round(f1, 4),
                "rocAuc": round(roc_auc, 4),
                "prAuc": round(pr_auc, 4),
                "calibrationBrier": round(brier, 4),
                "mae": round(mae, 4),
                "rmse": round(rmse, 4),
                "confusionMatrix": {"tp": tp, "fp": fp, "tn": tn, "fn": fn},
            },
            "topFeatures": top_features,
            "riskDistribution": {"high": high_risk, "medium": med_risk, "low": low_risk},
            "scoredCustomers": all_preds[:25],
        },
        "formulas": [
            "P(y=1|x) = 1 / (1 + exp(-(w·x_std + b))) via Gradient Descent (350 epochs, L2=0.01)",
            "Evaluasi hold-out split 70/30: Precision, Recall, F1, ROC-AUC, PR-AUC, Confusion Matrix, Brier Score",
        ],
        "explicitAssumptions": [
            f"Model dilatih pada {len(train_rows)} baris dan dievaluasi pada {len(val_rows)} baris terpisah (tanpa data leakage).",
            "Prediksi ML bersifat probabilistik dan memerlukan validasi ulang periodik terhadap data drift.",
        ],
    }


def calc_brand_perception_eval(p: Dict[str, Any]) -> Dict[str, Any]:
    baseline = p.get("baselineAttributes") or {
        "Trust": 74, "Quality": 78, "Value for Money": 70, "Innovation": 68,
        "Premium Image": 64, "Customer Centricity": 76, "Accessibility": 72, "Differentiation": 66,
    }
    price_change_pct = to_float(p.get("priceChangePct"), 10.0)
    messaging_shift = str(p.get("messagingShift") or "ROI & Enterprise Trust")
    reviews = p.get("reviews") or []

    delta_map = {
        "Trust": 4.0 if "Trust" in messaging_shift or "Authority" in messaging_shift else 1.5,
        "Quality": 3.5 if price_change_pct > 0 else -1.5,
        "Value for Money": -price_change_pct * 0.45,
        "Innovation": 4.5 if "Innovation" in messaging_shift or "AI" in messaging_shift else 1.0,
        "Premium Image": price_change_pct * 0.50 + (4.0 if "Premium" in messaging_shift else 1.0),
        "Customer Centricity": 3.0 if "Customer" in messaging_shift else 1.0,
        "Accessibility": -price_change_pct * 0.35,
        "Differentiation": 5.0,
    }

    attrs = []
    for k, base_val in baseline.items():
        bv = min(100.0, max(0.0, to_float(base_val, 70.0)))
        sv = min(100.0, max(0.0, bv + delta_map.get(k, 1.0)))
        attrs.append({
            "attribute": k,
            "baselineScore": round(bv, 1),
            "simulatedScore": round(sv, 1),
            "delta": round(sv - bv, 1),
        })

    pos_words = {"bagus", "cepat", "puas", "mantap", "andal", "mudah", "recommended", "worth", "great", "reliable", "helpful", "best"}
    neg_words = {"mahal", "lambat", "kecewa", "buruk", "susah", "ribet", "error", "gagal", "slow", "expensive", "poor", "bad"}
    sent_counts = {"positive": 0, "neutral": 0, "negative": 0}
    for rev_text in reviews:
        if not isinstance(rev_text, str):
            continue
        tokens = set(rev_text.lower().replace(",", " ").replace(".", " ").split())
        p_hit = len(tokens & pos_words)
        n_hit = len(tokens & neg_words)
        if p_hit > n_hit:
            sent_counts["positive"] += 1
        elif n_hit > p_hit:
            sent_counts["negative"] += 1
        else:
            sent_counts["neutral"] += 1

    avg_base = sum(a["baselineScore"] for a in attrs) / max(1, len(attrs))
    avg_sim = sum(a["simulatedScore"] for a in attrs) / max(1, len(attrs))

    return {
        "calculatorId": "brand_perception_eval",
        "epistemicType": "simulation",
        "summaryMetrics": [
            {"label": "Brand Equity Index (Baseline)", "value": round(avg_base, 1), "format": "number"},
            {"label": "Brand Equity Index (Simulasi)", "value": round(avg_sim, 1), "format": "number"},
            {"label": "Net Brand Perception Delta", "value": round(avg_sim - avg_base, 1), "format": "number"},
            {"label": "Ulasan Pelanggan Dianalisis", "value": len(reviews), "format": "number"},
        ],
        "breakdown": {
            "attributesComparison": attrs,
            "reviewSentiment": sent_counts,
            "messagingShift": messaging_shift,
            "priceChangePct": price_change_pct,
        },
        "formulas": [
            "Brand Equity Index = Rata-rata 8 Atribut Persepsi Merek (0-100)",
            "Sentiment Analysis: Klasifikasi leksikon deterministik hanya pada ulasan aktual yang diinput pengguna.",
        ],
        "explicitAssumptions": [
            f"Perubahan harga skenario: {price_change_pct:+.1f}% dengan arah pesan '{messaging_shift}'.",
            "Tidak ada data sentimen eksternal yang dikarang; ulasan dihitung murni dari input yang diberikan.",
        ],
    }


CALCULATORS = {
    "business_financial_auto": calc_business_financial_auto,
    "financial_model_10": calc_financial_model_10,
    "weighted_prioritization": calc_weighted_prioritization,
    "five_forces_score": calc_five_forces_score,
    "market_sizing": calc_market_sizing,
    "pricing_elasticity": calc_pricing_elasticity,
    "aarrr_funnel": calc_aarrr_funnel,
    "paid_media_roas": calc_paid_media_roas,
    "viral_k_factor": calc_viral_k_factor,
    "ab_test_power": calc_ab_test_power,
    "cohort_nps": calc_cohort_nps,
    "lead_scoring": calc_lead_scoring,
    "unit_economics": calc_unit_economics,
    "budget_allocation": calc_budget_allocation,
    "revenue_forecast": calc_revenue_forecast,
    "attribution_compare": calc_attribution_compare,
    "ice_rice_score": calc_ice_rice_score,
    "war_room_offer_eval": calc_war_room_offer_eval,
    "competitive_scenario_impact": calc_competitive_scenario_impact,
    "what_if_sensitivity": calc_what_if_sensitivity,
    "mcda_decision_scoring": calc_mcda_decision_scoring,
    "digital_twin_sim": calc_digital_twin_sim,
    "premortem_risk_matrix": calc_premortem_risk_matrix,
    "whitespace_opportunity_score": calc_whitespace_opportunity_score,
    "strategy_stress_test": calc_strategy_stress_test,
    "resource_optimizer": calc_resource_optimizer,
    "customer_ml_pipeline": calc_customer_ml_pipeline,
    "brand_perception_eval": calc_brand_perception_eval,
}


def main() -> None:
    try:
        raw = sys.stdin.read()
        payload = json.loads(raw or "{}")
        calc_id = payload.get("calculatorId")
        params = payload.get("params") or {}
        if calc_id not in CALCULATORS:
            print(json.dumps({"error": f"Unknown calculatorId: {calc_id}"}))
            sys.exit(1)
        result = CALCULATORS[calc_id](params)
        print(json.dumps(result))
    except Exception as exc:
        print(json.dumps({"error": str(exc)}))
        sys.exit(1)


if __name__ == "__main__":
    main()
