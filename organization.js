const organizationForm=document.querySelector('#organization-form');
const audienceInputs=[...document.querySelectorAll('input[name="audience"]')];
const requestSelect=document.querySelector('#org-request');
const requestOptions={
  organization:['Request to participate in SafePass','Update my organization’s resource listing','Suggest a resource','Ask a question'],
  individual:['Report changed information on a resource listing','Request an update to a resource listing','Suggest a resource','Ask how to help SafePass']
};
function setAudience(audience){
  const isOrganization=audience==='organization';
  document.querySelector('#org-organization-field').hidden=!isOrganization;
  document.querySelector('#org-phone-field').hidden=!isOrganization;
  document.querySelector('#org-website-field').hidden=!isOrganization;
  document.querySelector('#org-name').required=isOrganization;
  document.querySelector('#org-contact').required=isOrganization;
  document.querySelector('#org-email').required=isOrganization;
  document.querySelector('#contact-required-label').textContent=isOrganization?'(required)':'(optional)';
  document.querySelector('#email-required-label').textContent=isOrganization?'(required)':'(optional)';
  requestSelect.replaceChildren(...requestOptions[audience].map(label=>new Option(label,label)));
  document.querySelector('#org-submit-status').textContent='';
  document.querySelector('#org-email-draft').hidden=true;
}
audienceInputs.forEach(input=>input.addEventListener('change',()=>setAudience(input.value)));
organizationForm.addEventListener('submit',event=>{
  event.preventDefault();
  if(!organizationForm.reportValidity()) return;
  const fields=new FormData(organizationForm);
  const audience=fields.get('audience');
  const body=[
    `Submitting as: ${audience}`,
    fields.get('organization')?`Organization: ${fields.get('organization')}`:'',
    fields.get('contact_name')?`Name: ${fields.get('contact_name')}`:'',
    fields.get('contact_email')?`Email: ${fields.get('contact_email')}`:'',
    fields.get('contact_phone')?`Work phone: ${fields.get('contact_phone')}`:'',
    fields.get('website')?`Organization website: ${fields.get('website')}`:'',
    `Request: ${fields.get('request_type')}`,
    fields.get('service_details')?`Resource or update details:\n${fields.get('service_details')}`:''
  ].filter(Boolean).join('\n\n');
  const subject=`SafePass request — ${fields.get('request_type')}`;
  const emailDraft=document.querySelector('#org-email-draft');
  emailDraft.href=`mailto:safepass@example.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  emailDraft.hidden=false;
  document.querySelector('#org-submit-status').textContent='Your email draft is ready. It is addressed to the fake, unmonitored placeholder email shown above.';
});
setAudience('organization');
