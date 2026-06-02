import { supabase } from '../../lib/supabase';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const body = req.body;

  const payload = {
    lp_campaign_id: '34866',
    lp_supplier_id: '114935',
    lp_key: 'mw0hjvvqhl136',
    lp_action: body.lp_action || '',
    lp_subid1: body.lp_subid1 || '',
    lp_subid2: body.lp_subid2 || '',
    Agent_Name: body.Agent_Name || '',
    Center_Code: body.Center_Code || '',
    data_source: body.data_source || '',
    ip_adress: body.ip_adress || req.headers['x-forwarded-for'] || req.socket?.remoteAddress || '',
    first_name: body.first_name || '',
    last_name: body.last_name || '',
    number1: body.number1 || '',
    email: body.email || '',
    other_cancer_type: body.other_cancer_type || '',
    Diagnosis_Date: body.Diagnosis_Date || '',
    verification_id: body.verification_id || '',
    verification_id_2: body.verification_id_2 || '',
    street: body.street || '',
    city: body.city || '',
    state: body.state || '',
    zip: body.zip || '',
    date_of_birth: body.date_of_birth || '',
    notes: body.notes || '',
    external_id: body.external_id || '',
    currently_working_with_attorney: body.currently_working_with_attorney || '',
    medication: body.medication || '',
    who_is_doctor: body.who_is_doctor || '',
    inquiry_date: body.inquiry_date || '',
    alt_phone: body.alt_phone || '',
    Proof_Of_Cancer: body.Proof_Of_Cancer || '',
    plaid_ID: body.plaid_ID || '',
    Where_Diagnosed: body.Where_Diagnosed || '',
    Diagnosed_Address: body.Diagnosed_Address || '',
    Diagnosed_Phone: body.Diagnosed_Phone || '',
    Diagnosing_Doctor: body.Diagnosing_Doctor || '',
    Where_Treated: body.Where_Treated || '',
    Treated_Address: body.Treated_Address || '',
    Treated_Phone: body.Treated_Phone || '',
    Treated_Doctor: body.Treated_Doctor || '',
    Proof_of_Medication: body.Proof_of_Medication || '',
    Photo_ID_URL: body.Photo_ID_URL || '',
    Social_Security: body.Social_Security || '',
  };

  let lpStatus = 'ERROR';
  let lpLeadId = null;
  let lpCode = null;
  let lpMessage = null;

  // Submit to LeadProsper
  try {
    const response = await fetch('https://api.leadprosper.io/direct_post', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await response.json();
    lpStatus = data.status || 'ERROR';
    lpLeadId = data.lead_id || null;
    lpCode = data.code ?? null;
    lpMessage = data.message || '';
  } catch (err) {
    lpMessage = 'LeadProsper network error';
    console.error('LeadProsper error:', err);
  }

  // Save to Supabase (non-blocking — don't fail the response if DB is down)
  if (supabase && payload.lp_action !== 'test') {
    try {
      await supabase.from('leads').insert([{
        lead_id: lpLeadId,
        status: lpStatus,
        lp_code: lpCode,
        lp_message: lpMessage,
        first_name: payload.first_name,
        last_name: payload.last_name,
        email: payload.email,
        phone: payload.number1,
        alt_phone: payload.alt_phone,
        date_of_birth: payload.date_of_birth,
        street: payload.street,
        city: payload.city,
        state: payload.state,
        zip: payload.zip,
        diagnosis_date: payload.Diagnosis_Date,
        other_cancer_type: payload.other_cancer_type,
        medication: payload.medication,
        who_is_doctor: payload.who_is_doctor,
        where_diagnosed: payload.Where_Diagnosed,
        diagnosed_address: payload.Diagnosed_Address,
        diagnosed_phone: payload.Diagnosed_Phone,
        diagnosing_doctor: payload.Diagnosing_Doctor,
        where_treated: payload.Where_Treated,
        treated_address: payload.Treated_Address,
        treated_phone: payload.Treated_Phone,
        treated_doctor: payload.Treated_Doctor,
        currently_working_with_attorney: payload.currently_working_with_attorney,
        social_security: payload.Social_Security,
        verification_id: payload.verification_id,
        verification_id_2: payload.verification_id_2,
        external_id: payload.external_id,
        agent_name: payload.Agent_Name,
        center_code: payload.Center_Code,
        data_source: payload.data_source,
        ip_address: payload.ip_adress,
        notes: payload.notes,
        proof_of_cancer: payload.Proof_Of_Cancer,
        proof_of_medication: payload.Proof_of_Medication,
        photo_id_url: payload.Photo_ID_URL,
        plaid_id: payload.plaid_ID,
        inquiry_date: payload.inquiry_date,
        lp_subid1: payload.lp_subid1,
        lp_subid2: payload.lp_subid2,
        submitted_at: new Date().toISOString(),
      }]);
    } catch (dbErr) {
      console.error('Supabase insert error:', dbErr);
    }
  }

  return res.status(200).json({
    status: lpStatus,
    lead_id: lpLeadId,
    code: lpCode,
    message: lpMessage,
  });
}
