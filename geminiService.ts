import { GoogleGenAI } from "@google/genai";
import { PortData } from "./types";

const getEnv = (key: string) => {
  try {
    // @ts-ignore
    if (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env[key]) {
      // @ts-ignore
      return import.meta.env[key];
    }
  } catch (e) { /* ignore */ }

  try {
    // @ts-ignore
    if (typeof process !== 'undefined' && process.env && process.env[key]) {
      // @ts-ignore
      return process.env[key];
    }
  } catch (e) { /* ignore */ }

  return '';
};

export const generateOperationalInsight = async (data: PortData): Promise<string> => {
  try {
    const apiKey = getEnv('VITE_API_KEY') || getEnv('API_KEY') || '';
    
    if (!apiKey) {
        return "Erro: Chave de API não configurada. Adicione VITE_API_KEY nas variáveis de ambiente da Vercel.";
    }

    const ai = new GoogleGenAI({ apiKey });

    const contextData = {
      kpis: data.kpis,
      berths: data.berths.map(b => ({
        berth: b.name,
        status: b.status,
        ship: b.ship ? { 
          name: b.ship.name, 
          progress: b.ship.progress, 
          balance: b.ship.balance, 
          etb: b.ship.etb,
          ets: b.ship.ets 
        } : 'Empty'
      })),
      storage: data.storage.map(s => {
        if (s.subUnits && s.subUnits.length > 0) {
           return {
             name: s.name,
             totalPercent: s.percent,
             bays: s.subUnits.map(sub => ({ name: sub.name, percent: Math.round((sub.current / sub.capacity) * 100) }))
           };
        }
        return { name: s.name, percent: s.percent };
      })
    };

    const dataString = JSON.stringify(contextData);

    const prompt = `
      Você é um Gerente de Operações Portuárias experiente. Analise os seguintes dados operacionais.
      
      Dados: ${dataString}

      Forneça um resumo executivo estratégico (máximo 3 frases) obrigatoriamente em PORTUGUÊS (Brasil).
      1. Comente sobre o ritmo de produtividade atual.
      2. Identifique possíveis gargalos ou atrasos nos navios.
      3. Alerte sobre a capacidade dos armazéns ou silos, citando baias específicas se necessário.
      
      Seja direto e profissional. Não use formatação markdown como negritos ou listas, apenas texto puro.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
    });

    return response.text || "Nenhum insight gerado.";
  } catch (error) {
    console.error("Error generating insight:", error);
    return "Análise de IA indisponível no momento. Verifique sua chave de API.";
  }
};