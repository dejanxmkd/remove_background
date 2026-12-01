(function(){
  "use strict";
  const service=document.body.dataset.service||"Service";
  const form=document.querySelector("#serviceInquiryForm");
  if(!form)return;
  const account=document.querySelector("#serviceAccount");
  const user=document.querySelector("#serviceName");
  const email=document.querySelector("#serviceEmail");
  const status=document.querySelector("#serviceFormFeedback");
  const submit=form.querySelector('button[type="submit"]');
  // The storefront prototype persists only the selected account name, not a
  // verified customer identity or email address.
  try{
    const selected=localStorage.getItem("td-active-shopping-for-v1");
    if(selected&&["Fresh Market","City Grocers"].includes(selected))account.value=selected;
  }catch(e){}
  form.addEventListener("submit",async function(event){
    event.preventDefault();
    if(!form.reportValidity())return;
    if(!form.querySelector('[name="consent"]').checked)return;
    const payload={
      name:user.value.trim(),
      email:email.value.trim(),
      phone:form.elements.phone.value.trim(),
      company:account.value.trim(),
      service:service,
      message:form.elements.message.value.trim(),
      _subject:"True Distributors — "+service+" contact request",
      _template:"table",
      _captcha:"true"
    };
    status.textContent="";
    status.className="form-feedback";
    submit.disabled=true;
    submit.textContent="SENDING REQUEST…";
    try{
      const response=await fetch("https://formsubmit.co/ajax/help@truedistro.com",{
        method:"POST",headers:{"Content-Type":"application/json","Accept":"application/json"},
        body:JSON.stringify(payload)
      });
      const result=await response.json();
      if(!response.ok||result.success===false||result.success==="false")throw Error("Delivery could not be confirmed");
      status.className="form-feedback success";
      status.textContent="Request submitted. Our team will review it and get in touch.";
      form.reset();
    }catch(error){
      status.className="form-feedback error";
      status.textContent="The request could not be delivered automatically. Please email our team using the link below.";
      let mail=document.querySelector("#serviceMailFallback");
      if(!mail){
        mail=document.createElement("a");mail.id="serviceMailFallback";
        mail.style.cssText="font-size:13px;color:#6633cc;text-decoration:underline;font-weight:700";
        status.insertAdjacentElement("afterend",mail);
      }
      mail.textContent="Open email with your request";
      mail.href="mailto:help@truedistro.com?subject="+encodeURIComponent(payload._subject)+
        "&body="+encodeURIComponent("Please contact me about "+service+".\n\nName: "+payload.name+"\nEmail: "+payload.email+"\nPhone: "+payload.phone+"\nBusiness: "+payload.company+"\nMessage: "+payload.message);
    }finally{
      submit.disabled=false;submit.textContent="SEND CONTACT REQUEST";
    }
  });
})();