'use client';

import { useState } from 'react';
import { formatCurrency } from '@/lib/utils';
import { SECTOR_OPTIONS, PROVINCE_OPTIONS, INVESTMENT_TYPE_OPTIONS } from '@/lib/constants';

interface IncentiveResult {
  taxExemption: number;
  dutyExemption: number;
  totalBenefit: number;
  exemptionYears: number;
}

export default function CalculatorPage() {
  const [amount, setAmount] = useState('1000000');
  const [sector, setSector] = useState('TECHNOLOGY');
  const [province, setProvince] = useState('PHNOM_PENH');
  const [type, setType] = useState('FOREIGN_DIRECT');
  const [result, setResult] = useState<IncentiveResult | null>(null);

  const calculate = () => {
    const investmentAmount = parseFloat(amount) || 0;

    const sectorMultiplier: Record<string, number> = {
      TECHNOLOGY: 0.5, AGRICULTURE: 0.6, INDUSTRY: 0.4,
      TOURISM: 0.5, INFRASTRUCTURE: 0.7, ENERGY: 0.6,
      EDUCATION: 0.5, HEALTH: 0.5, CONSTRUCTION: 0.3,
      TRANSPORT: 0.5, TELECOMMUNICATION: 0.4, MINING: 0.2,
      BANKING_FINANCE: 0.3, OTHER: 0.3,
    };

    const sezProvinces = ['PREAH_SIHANOUK', 'KOH_KONG', 'BANTEAY_MEANCHEY', 'POIPET'];
    const provinceBonus = sezProvinces.includes(province) ? 0.15 : 0;

    const typeMultiplier = type === 'FOREIGN_DIRECT' ? 1.0 : type === 'JOINT_VENTURE' ? 0.85 : 0.7;

    const sm = sectorMultiplier[sector] || 0.3;
    const exemptionRate = Math.min(sm + provinceBonus, 0.9) * typeMultiplier;

    let exemptionYears = 3;
    if (exemptionRate > 0.6) exemptionYears = 9;
    else if (exemptionRate > 0.5) exemptionYears = 6;
    else if (exemptionRate > 0.35) exemptionYears = 4;

    const annualTax = investmentAmount * 0.2 * exemptionRate;
    const taxExemption = annualTax * exemptionYears;
    const dutyExemption = investmentAmount * 0.05 * exemptionRate;
    const totalBenefit = taxExemption + dutyExemption;

    setResult({
      taxExemption: Math.round(taxExemption),
      dutyExemption: Math.round(dutyExemption),
      totalBenefit: Math.round(totalBenefit),
      exemptionYears,
    });
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-cdc-900 text-white py-4">
        <div className="max-w-4xl mx-auto px-4">
          <h1 className="text-xl font-bold">Investment Incentive Calculator</h1>
          <p className="text-blue-200 text-sm">Estimate potential tax and duty benefits</p>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="bg-white rounded-xl border p-6 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="label">Investment Amount (USD)</label>
              <input type="number" className="input" value={amount} onChange={(e) => setAmount(e.target.value)} min="0" />
            </div>
            <div>
              <label className="label">Sector</label>
              <select className="input" value={sector} onChange={(e) => setSector(e.target.value)}>
                {SECTOR_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">Province</label>
              <select className="input" value={province} onChange={(e) => setProvince(e.target.value)}>
                {PROVINCE_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">Investment Type</label>
              <select className="input" value={type} onChange={(e) => setType(e.target.value)}>
                {INVESTMENT_TYPE_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
              </select>
            </div>
          </div>

          <button onClick={calculate} className="btn-primary w-full">
            Calculate Incentives
          </button>
        </div>

        {result && (
          <div className="mt-6 bg-white rounded-xl border p-6">
            <h2 className="text-lg font-semibold mb-4">Estimated Benefits</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-4 bg-blue-50 rounded-lg text-center">
                <p className="text-sm text-blue-600 mb-1">Tax Exemption</p>
                <p className="text-2xl font-bold text-blue-800">{formatCurrency(result.taxExemption)}</p>
                <p className="text-xs text-blue-500">Over {result.exemptionYears} years</p>
              </div>
              <div className="p-4 bg-green-50 rounded-lg text-center">
                <p className="text-sm text-green-600 mb-1">Duty Exemption</p>
                <p className="text-2xl font-bold text-green-800">{formatCurrency(result.dutyExemption)}</p>
              </div>
              <div className="p-4 bg-amber-50 rounded-lg text-center">
                <p className="text-sm text-amber-600 mb-1">Total Benefits</p>
                <p className="text-2xl font-bold text-amber-800">{formatCurrency(result.totalBenefit)}</p>
              </div>
            </div>
            <div className="mt-4 p-3 bg-gray-50 rounded-lg text-sm text-gray-600">
              <p className="font-medium mb-1">Qualified Investment Period: {result.exemptionYears} years</p>
              <p>This is an estimate only. Actual benefits depend on final CDC approval and applicable laws.</p>
            </div>
          </div>
        )}

        <div className="mt-6 bg-white rounded-xl border p-6">
          <h2 className="text-lg font-semibold mb-3">About Investment Incentives</h2>
          <div className="text-sm text-gray-600 space-y-2">
            <p>Cambodia offers generous investment incentives under the Law on Investment:</p>
            <ul className="list-disc pl-5 space-y-1">
              <li>Up to 9 years of income tax exemption (Tax Holiday)</li>
              <li>Special depreciation of 40% in the first year</li>
              <li>Duty-free import of production equipment and materials</li>
              <li>Additional incentives for SEZ locations and priority sectors</li>
              <li>VAT exemption on imported capital equipment</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
