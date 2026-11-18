import { api } from "../../../api/client";

export interface AiNotice {
  provider: string;
  providerName: string;
  sentToThirdParty: boolean;
  audioSent: boolean;
  message: string;
}

export const legalService = {
  /** Aviso público sobre cómo se usa la IA (qué se envía y a quién). */
  getAiNotice(): Promise<AiNotice> {
    return api<AiNotice>("/legal/ai-notice");
  },
};
