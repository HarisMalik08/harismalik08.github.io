// Words the calculators write on the page. T('English {0}', value) gives the Urdu on Urdu pages.
(function () {
  const UR = {
    'Salary for the year': 'سال کی تنخواہ', 'Highest rate reached': 'سب سے اونچی شرح', 'Tax for the year': 'سال کا ٹیکس',
    'Tax each month': 'ہر ماہ ٹیکس', 'Take-home each month': 'ہر ماہ ہاتھ میں',
    'You pay {0} less this year than under the 2025-26 rates.': 'آپ اس سال 2025-26 کی شرحوں کے مقابلے میں {0} کم ادا کرتے ہیں۔',
    'Your tax is the same as under the 2025-26 rates.': 'آپ کا ٹیکس 2025-26 کی شرحوں کے برابر ہی ہے۔',
    '{0} units at {1}': '{0} یونٹ × {1}', 'Fixed charge': 'فکسڈ چارج', 'Surcharge': 'سرچارج', 'Adjustments': 'ایڈجسٹمنٹس',
    'Electricity duty': 'الیکٹرسٹی ڈیوٹی', 'Sales tax': 'سیلز ٹیکس', 'Income tax (not on taxpayer list)': 'انکم ٹیکس (ٹیکس پیئر لسٹ میں نہیں)',
    'Total': 'کل رقم', 'lifeline': 'لائف لائن', 'protected': 'پروٹیکٹڈ', 'unprotected': 'ان پروٹیکٹڈ',
    '{0} units is over the {1} limit, so this is worked out at {2} rates.': '{0} یونٹ {1} کی حد سے زیادہ ہیں، اس لیے حساب {2} نرخ پر لگایا گیا ہے۔',
    'Gold': 'سونا', 'Silver': 'چاندی', 'Everything you own': 'آپ کا کل مال', 'Less debts due': 'منہا: واجب الادا قرض',
    'Net wealth': 'خالص مال', 'Zakat due': 'واجب زکوٰۃ',
    'Enter the price per tola so your gold or silver is counted.': 'سونے یا چاندی کو شمار کرنے کے لیے فی تولہ قیمت لکھیں۔',
    'Your net wealth reaches nisab. Zakat is 2.5% of it.': 'آپ کا خالص مال نصاب کو پہنچتا ہے۔ زکوٰۃ اس کا 2.5% ہے۔',
    'Your net wealth is below nisab, so no zakat is due on these figures.': 'آپ کا خالص مال نصاب سے کم ہے، اس لیے ان اعداد پر کوئی زکوٰۃ واجب نہیں۔',
    'Monthly instalment': 'ماہانہ قسط', 'Total you pay': 'کل ادائیگی', 'Markup on top of the loan': 'قرض کے اوپر مارک اپ',
    'Square feet': 'مربع فٹ', 'Square yards (gaz)': 'مربع گز', 'Marla': 'مرلہ', 'Kanal': 'کنال', 'Acres': 'ایکڑ',
    'Tola': 'تولہ', 'Grams': 'گرام', 'Masha': 'ماشہ', 'Ratti': 'رتی', 'Gold value': 'سونے کی قیمت',
    'Enter the price per tola to see the value.': 'قیمت دیکھنے کے لیے فی تولہ نرخ لکھیں۔',
    'crore': 'کروڑ', 'lakh': 'لاکھ', 'thousand': 'ہزار', 'Share on WhatsApp': 'واٹس ایپ پر بھیجیں'
  };
  const urdu = document.documentElement.lang === 'ur';
  window.T = (text, ...values) => ((urdu && UR[text]) || text).replace(/\{(\d)\}/g, (m, i) => values[i]);
})();
