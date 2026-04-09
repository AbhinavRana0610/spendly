import { suggestCategory } from '../services/aiService';

export const parseVoiceResult = (transcript) => {
  const text = transcript.toLowerCase();
  
  // 1. Extract amount
  // Matches "500", "$500", "500 dollars", "five hundred" (though numeric is easier)
  // We'll focus on numbers for simplicity as per requirements
  const amountMatch = text.match(/(\d+)/);
  const amount = amountMatch ? parseFloat(amountMatch[0]) : null;

  // 2. Suggest category based on the text
  const category = suggestCategory(text);

  // 3. Extract note
  // If we found an amount and category, we can try to clean the note 
  // but for simplicity we'll just use the transcript as the base note
  // or remove the amount part.
  let note = transcript;
  if (amountMatch) {
    note = note.replace(amountMatch[0], '').trim();
  }

  return { amount, category, note };
};
