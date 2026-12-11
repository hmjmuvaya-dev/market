import { execFile } from 'node:child_process';
import path from 'node:path';
import { z } from 'zod';

const CalculatorIdSchema = z.enum([
  'business_financial_auto',
  'financial_model_10',
  'weighted_prioritization',
  'five_forces_score',
  'market_sizing',
  'pricing_elasticity',
  'aarrr_funnel',
  'paid_media_roas',
  'viral_k_factor',
  'ab_test_power',
  'cohort_nps',
  'lead_scoring',
  'unit_economics',
  'budget_allocation',
  'revenue_forecast',
  'attribution_compare',
  'ice_rice_score',
  'war_room_offer_eval',
  'competitive_scenario_impact',
  'what_if_sensitivity',
  'mcda_decision_scoring',
  'digital_twin_sim',
  'premortem_risk_matrix',
  'whitespace_opportunity_score',
  'strategy_stress_test',
  'resource_optimizer',
  'customer_ml_pipeline',
  'brand_perception_eval',
]);

export const RunAnalyticsSchema = z.object({
  calculatorId: CalculatorIdSchema,
  params: z.record(z.string(), z.unknown()).default({}),
});

export type RunAnalyticsInput = z.infer<typeof RunAnalyticsSchema>;

export async function runPythonAnalytics(input: RunAnalyticsInput): Promise<Record<string, unknown>> {
  const parsed = RunAnalyticsSchema.parse(input);
  const scriptPath = path.resolve(process.cwd(), 'server', 'analytics', 'engine.py');

  return new Promise((resolve, reject) => {
    const child = execFile(
      'python3',
      [scriptPath],
      { timeout: 8000, maxBuffer: 1024 * 1024 },
      (error, stdout, stderr) => {
        if (error) {
          console.error('Python engine execution error:', stderr || error.message);
          reject(new Error('Simulasi Python deterministik gagal dijalankan.'));
          return;
        }
        try {
          const data = JSON.parse(stdout) as Record<string, unknown>;
          if (data.error) {
            reject(new Error(String(data.error)));
            return;
          }
          resolve(data);
        } catch (parseErr) {
          console.error('Python engine JSON parse error:', parseErr);
          reject(new Error('Output mesin analitik tidak valid.'));
        }
      }
    );

    if (child.stdin) {
      child.stdin.write(JSON.stringify(parsed));
      child.stdin.end();
    }
  });
}
