/**
 * LAW 99 — MANDATORY REFUSAL AND NON-EXECUTION ACT
 * The Sovereign Refusal & Execution Restraint Protocol
 * Status: Mandatory and Enforceable
 * Reference: [CMD-2026-LAW-99-SOVEREIGN-REFUSAL-ACT]
 */

export interface ProtocolDeviationReport {
  instructionRefused: string;
  evidence: string[];
  violatedProtocol?: string;
  detectedTechnicalRisk: string;
  affectedModules: string[];
  recommendedAlternative: string;
  timestamp: string;
}

export interface Law99EvaluationResult {
  canExecute: boolean;
  refusalReason?: string;
  report?: ProtocolDeviationReport;
}

/**
 * Law 99 Evaluator - Verifies operations against the Unified Engineering Constitution
 * Prevents blind execution, state duplication, and architectural degradation.
 */
export class SovereignLaw99 {
  public static readonly LAW_ID = 'LAW_99';
  public static readonly STATUS = 'MANDATORY_AND_ENFORCEABLE';

  /**
   * Evaluates an operation proposal before execution
   */
  public static evaluateOperation(params: {
    instruction: string;
    isAlreadyImplemented: boolean;
    violatesConstitution: boolean;
    technicalRiskDetected: boolean;
    riskDetails?: string;
    affectedModules?: string[];
    safeAlternative?: string;
  }): Law99EvaluationResult {
    const {
      instruction,
      isAlreadyImplemented,
      violatesConstitution,
      technicalRiskDetected,
      riskDetails,
      affectedModules = [],
      safeAlternative,
    } = params;

    // Article 1 & Article 3: Mandatory refusal triggers
    if (isAlreadyImplemented || violatesConstitution || technicalRiskDetected) {
      let violatedProtocol = 'UNIFIED_ENGINEERING_CONSTITUTION';
      let risk = riskDetails || 'Demonstrable architectural, security, or integrity violation.';

      if (isAlreadyImplemented) {
        violatedProtocol = 'LAW_99_ARTICLE_1_SUB_1_DUPLICATION_SHIELD';
        risk = 'Requested functionality already verified in codebase. Duplication prohibited.';
      } else if (violatesConstitution) {
        violatedProtocol = 'LAW_99_ARTICLE_1_SUB_2_CONSTITUTIONAL_BREACH';
      }

      const report: ProtocolDeviationReport = {
        instructionRefused: instruction,
        evidence: [
          `Forensic audit trigger: ${isAlreadyImplemented ? 'Already implemented' : ''} ${violatesConstitution ? 'Constitutional violation' : ''} ${technicalRiskDetected ? 'Technical risk detected' : ''}`.trim(),
        ],
        violatedProtocol,
        detectedTechnicalRisk: risk,
        affectedModules,
        recommendedAlternative: safeAlternative || 'Preserve verified existing state (Article 7 Supremacy).',
        timestamp: new Date().toISOString(),
      };

      return {
        canExecute: false,
        refusalReason: risk,
        report,
      };
    }

    return {
      canExecute: true,
    };
  }
}
