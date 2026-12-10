const con=require('../mysql_connection/conn');
const crypto= require('crypto');
 require('dotenv').config();



 const GenerateLoanID= async(conn)=>{
  let LoanId=null;
  let exist=true;
  while(exist){
    const number= crypto.randomInt(1000,10000)
     LoanId=`LN${number}`
     const [row]= await conn.execute(`SELECT loan_id FROM loan WHERE loan_id=? LIMIT 1`,[LoanId])
        exist=row.length>0

  }
  
  if(exist===false) return LoanId

 }

 const GenerateClientId= async(conn)=>{
  let clientId=null;
  let exist=true;

  while(exist){
    const Id=crypto.randomInt(100000,1000000);
    clientId=Id;
       const [row]= await conn.execute(`SELECT client_id  FROM client WHERE client_id= ?`,[clientId]);
       exist=row.length>0;
  }

  if(exist===false) return clientId

 }


  const GeneratePaymentSchedule=( loanId,installmentAmount,pay_frequency,totalPay)=>{
       
    const totalAmount=Number(totalPay);
    const installment=Number(installmentAmount)

    const numberOfPayments=Math.ceil(totalAmount/installment)
    let dueDate=new Date();
      const schedules=[];  

    for(let i=0; i < numberOfPayments; i++){
        if(pay_frequency?.toLowerCase()==='daily'){
           dueDate.setDate(dueDate.getDate()+1);
        }

        if(pay_frequency?.toLowerCase()==='weekly'){
            dueDate.setDate(dueDate.getDate()+7);
        }


        if(pay_frequency?.toLowerCase()==='monthly'){
            dueDate.setMonth(dueDate.getMonth()+1);
        }

         const amountDue=
         i===numberOfPayments-1 ? totalAmount-installment*i:installment
        
         schedules.push({
            loanId:loanId,
            installmentNumer:i+1,
            dueDate:new Date(dueDate),
            expectedamount:amountDue,
            amountPaid:0,
            status:"pending"
         })

        
    }
         return schedules;


    

  }


const FindCurrentBranchBorrowers = async (req, res) => {
    if (!req.user) return;

    const { compId, branchId } = req.user;
 

    try {
        const [result] = await con.execute(`
            SELECT cl.company_id,cl.branch_id,cl.client_id, cl.national_id,cl.client_name,
                cl.phone,cl.client_address,cl.bussiness_type,cl.bussiness_location,
                cl.client_bussinessName,  cs.interest_percentage,cs.payment_frequency 
                 FROM client AS cl LEFT JOIN setting AS cs  ON cl.company_id = cs.company_id
                WHERE cl.company_id = ? AND cl.branch_id = ?
            `,
            [compId, branchId]
        );

        if (result.length > 0) {
            return res.status(200).json(result);
        }

        return res.status(404).json({isavailable: false});

    } catch (err) {
        console.log('Error in FindCurrentBranchBorrowers controller', err.message);
        return res.status(500).json({success: false,messagekey: 'errors.server_error'});
    }
};


const HandleSaveLoaninfo= async(req,res)=>{
   if(!req.user) return null;
    const file= req.fiel ? req.file.originalname:null
 
    let conn;

       const { clientId,client_name,client_address,client_contact,IdNumber,client_B_type, 
         client_B_location,client_B_Name, amount, payment_frequency,intrest,security_name,
         guarantor_name,guarantor_contact,cashier_name,installment,guarantor_address }=req.body;

       
           let {branchId,compId}=req.user;
           let totalPay= Number(amount)+amount*(intrest>0 ? intrest/100:0);
           const amountNumber=Number(amount);
           let amountAfterOfficeCharge=amountNumber;
           let chargeAmount=0;
                
   try{

   
    conn=await con.getConnection();
    await conn.beginTransaction();
     const loanid=await GenerateLoanID(conn);
      const schedules=
       GeneratePaymentSchedule(loanid,installment,payment_frequency,totalPay)
      const loan_closingDate= schedules[schedules.length-1].dueDate;
      
        const [officecharge]=await conn.execute(`SELECT interest_percentage,
        startup_amount, end_amount FROM office_charge WHERE company_id=? AND 
        branch_id=?`,[compId,branchId]);

        const office=officecharge.find(
            (item)=>
            amountNumber>=Number(item.startup_amount)&&amountNumber<=Number(item.end_amount)
            
        );

        if(office){
            const officeinterest=office.interest_percentage;
            const office_charge=amountNumber*(officeinterest/100)
            chargeAmount+=office_charge
            amountAfterOfficeCharge= amountNumber-office_charge;
        }

        console.log(chargeAmount)

     if(clientId){
     const [ExistingLoanData] = await conn.execute(`
    SELECT l.loan_id,l.client_id,l.client_name,l.totalpay,
    l.amount_given,b.branch_id,b.branch_name,ps.expected_amount,
    ps.paid_amount, ps.due_date, ps.status FROM loan l INNER JOIN
     branch b ON l.branch_id = b.branch_id INNER JOIN payment_schedule ps 
    ON l.loan_id = ps.loan_id WHERE l.client_id = ? AND l.company_id=?
`, [clientId,compId]);

   if(ExistingLoanData.length>0){
        const ClientLoanmapInfo={};
          ExistingLoanData.forEach((loan)=>{
            if(!ClientLoanmapInfo[loan.loan_id]){
                ClientLoanmapInfo[loan.loan_id]={
                    LoanId:loan.loan_id,
                    clientId:loan.client_id,
                    clientname:loan.client_name,
                    branch_name:loan.branch_name,
                    LoanAmount:loan.amount_given,
                    TotalExpected:0,
                    TotalPaid:0,
                    TotalUnpaid:0,
                    unpaidDays:0,
                    PartialPaymentCount:0,
                    
                }

            }

            const Loan=ClientLoanmapInfo[loan.loan_id];
            const expected=Number(loan.expected_amount);
            const paid=Number(loan.paid_amount);
            const  unPaid=Math.max(expected-paid,0);

            Loan.TotalExpected+=expected;
            Loan.TotalPaid+=paid;
            Loan.TotalUnpaid+=unPaid;

           if(loan.status?.toLowerCase()==='paid'){
             Loan.TotalPaidCount++;
           }
           if(loan.status?.toLowerCase()==='partial_paid'){
            Loan.PartialPaymentCount++;
           }
            if(loan.status==='overdue'){
               Loan.unpaidDays++;
            }
       
                

          })

          let TotalExpectedTopay=0;
          let TotalAmountPaid=0;
          let TotalUnpaidLoanAmount=0;
          let TotalLoan=0;
          let ClientName=null;
          const currentLoanInfo= Object.values(ClientLoanmapInfo);

         currentLoanInfo.forEach((loan)=>{
          TotalLoan+=currentLoanInfo.length;
          ClientName=loan.clientname;
          TotalExpectedTopay+=Number(loan.TotalExpected||0);
          TotalAmountPaid+=Number(loan.TotalPaid||0)
          TotalUnpaidLoanAmount+=Number(loan.TotalUnpaid||0);
         })
         
         const paymentRate=TotalExpectedTopay >0 ?
          Math.ceil((TotalAmountPaid/TotalExpectedTopay)*100):0;
            return res.status(200).json(
              {
                hasRecord:true,
                clientRecord:{
                  client_name:ClientName,
                   TotalAmountPaid:TotalAmountPaid,TotalLoan:TotalLoan,
                   TotalExpectedTopay:TotalExpectedTopay,
                TotalUnpaidLoanAmount:TotalUnpaidLoanAmount,paymentRate:paymentRate,
                loanInfo:currentLoanInfo

                }
              
              },
            );
        }
         else{
     const values = schedules.map((schedule) => [
    schedule.loanId,
     schedule.dueDate,
     schedule.expectedamount,
    schedule.amountPaid,
    schedule.status,
   ]);

   
await conn.execute(`
 INSERT INTO loan (loan_id, company_id, branch_id, client_id, client_name, national_id,
  client_address, client_contact, bussiness_location, bussiness_Type, client_bussinessName,
   guarantor_name, guarantor_address,guarantor_contacts, amount_given, Balance,DailyInstallment, 
   amountAfterOfficeCharge, chargeAmount, totalpay,fees,loan_closingDate,
    pay_frequency, security_name,sec_pic, approved) VALUES 
    (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)
`,[loanid,compId,branchId,clientId,client_name,IdNumber,client_address,client_contact,client_B_location
  ,client_B_type,client_B_Name,guarantor_name,guarantor_address,guarantor_contact,amount,amount,installment,
  amountAfterOfficeCharge,chargeAmount,totalPay,intrest,loan_closingDate,payment_frequency,security_name
  ,file,cashier_name
]);



 await conn.query(
  `INSERT INTO payment_schedule
   (loan_id, due_date, expected_amount, paid_amount, status)
   VALUES ?`,
  [values]
);


    
    await conn.commit();

    return res.status(200).json({success:true,
      hasRecord:false,
        TotalLoanPayment:totalPay,
        clientAllowedLoan:amountAfterOfficeCharge,
        messagekey:'success.loan_application_success'});

        }

        
    }   

    else{

      if(conn) await conn.rollback();
      return res.status(400).json({
        success:false,
        messagekey:'error.client_not_registered'
      })
    }
 
   


   }


   catch(err){
    if(conn) {
        await conn.rollback();
    }
      console.log(`Error in Handle saveclientinfo controller ${err.message}`,err);
      return res.status(500).json({success:false,messagekey:'errors.server_error'})
   } finally{
    if(conn) await conn.release();
   }
}


const FetchBorrowerInformation= async(req,res)=>{
  if(!req.user) return
  const {compId,branchId}=req.user;
     const {limit,page,search}=req.query;
     const Limitnum= Number(limit);
     const offset=(Number(page)-1)*Limitnum;
     let searchValue=`%${search}%`;

  try{

    const params=[compId,branchId];
  
    let query=` SELECT client_id, national_id, client_name, phone,
       client_address, bussiness_type, bussiness_location, 
      client_bussinessName FROM client WHERE company_id=? 
      AND branch_id=?`
      
     if(search){
       query += ` AND(client_name LIKE ? OR phone LIKE ? OR client_id LIKE ?) `
       params.push(searchValue,search,search)
     }

     query+=` ORDER BY id DESC LIMIT ? OFFSET ?`
      params.push(Limitnum,offset);

      const [result] =await con.execute(query,params);
   
      if(result.length>0){
        let countquery= `SELECT COUNT(*) AS totalBorrower FROM  client WHERE company_id=? AND branch_id=?`
        const countparams=[compId,branchId];
          if(search){
            countquery+=` AND(client_name LIKE ? OR phone LIKE ? OR client_id LIKE ?)`;
            countparams.push(searchValue,search,search);
          } 

          const [totalrecord]=await  con.execute(countquery,countparams);
          const TotalPage= Math.ceil(totalrecord[0].totalBorrower/Limitnum);
         

          return res.status(200).json({
            borrowersInfo:result,
            totalpage:TotalPage,
            totalRecord:totalrecord[0].totalBorrower

          })

        }
          
      return res.status(404).json({size:0,messagekey:"error.data_not_found"})
   

  }

  catch(err){
    console.log(`Error in FetchBorrowerInformation ${err.message}`)
    return res.status(500).json({size:1,messagekey:"error.servererror"})
  }
}





const HandleLoanConfirm= async(req,res)=>{
  if(!req.user) return
  const {compId,branchId}=req.user;
 
  const { clientId,client_name,client_B_Name,client_address,client_contact,IdNumber,client_B_type, 
         client_B_location, amount, payment_frequency,intrest,security_name,
         guarantor_name,guarantor_contact,cashier_name,installment,guarantor_address }=req.body;

         let conn;
         let totalPay=Number(amount)+Number(amount*intrest>0 ? amount*intrest/100:0)
           const amountNumber=Number(amount);
           let amountAfterOfficeCharge=amountNumber;
           let chargeAmount=0;
           let file= req.file ? req.file.originalname:null
           

    
  try{
 
    conn=await con.getConnection();
    await conn.beginTransaction();
  const loanId=await GenerateLoanID(conn)
  const schedules= GeneratePaymentSchedule(loanId,installment,payment_frequency,totalPay)
    const values = schedules.map((schedule) => [schedule.loanId,schedule.dueDate,
     schedule.expectedamount,schedule.amountPaid,schedule.status,]);
     let loan_closingDate=schedules[schedules.length-1].dueDate;
     const [office_charge]=await conn.execute(`SELECT interest_percentage,
        startup_amount, end_amount FROM office_charge WHERE company_id=? AND 
        branch_id=?`,[compId,branchId])
        console.log(office_charge);

      const office= office_charge.find((item)=>{
         amountNumber>=Number(item.startup_amount)&&amountNumber<=Number(item.end_amount)
         
      })
      console.log(office);

           if(office){
            const officeinterest=office.interest_percentage;
            const office_charge=amountNumber*(officeinterest/100)
            chargeAmount+=office_charge;
            amountAfterOfficeCharge= amountNumber-office_charge;
        }
      

        console.log((chargeAmount,amountAfterOfficeCharge))
    
await conn.execute(`
 INSERT INTO loan (loan_id, company_id, branch_id, client_id, client_name, national_id,
  client_address, client_contact, bussiness_location,bussiness_Type,client_bussinessName,
   guarantor_name, guarantor_address,guarantor_contacts,amount_given,Balance,DailyInstallment, 
   amountAfterOfficeCharge,chargeAmount,totalpay,fees,loan_closingDate,
    pay_frequency, security_name,sec_pic, approved) VALUES 
    (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)
`,[loanId,compId,branchId,clientId,client_name,IdNumber,client_address,client_contact,client_B_location
  ,client_B_type,client_B_Name,guarantor_name,guarantor_address,guarantor_contact,amount,amount,installment,
  amountAfterOfficeCharge,chargeAmount,totalPay,intrest,loan_closingDate,payment_frequency,security_name
  ,file,cashier_name
]);


 await conn.query(
  `INSERT INTO payment_schedule
   (loan_id, due_date, expected_amount, paid_amount, status)
   VALUES ?`,
  [values]
);


  

    await conn.commit();

    return res.status(200).json({success:true,messagekey:'success.loan_confirmation_success'})
 
  }

  catch(err){
    if(conn){ await conn.rollback(); }
    console.log(`Error in confirmLoan controller ${err.message}`)
     return res.status(500).json({success:false,messagekey:'error.servererror'})
  }finally{
   if(conn) await conn.release();
  }
}


const ReturnCurrentBranchLoans= async(req,res)=>{
  if(!req.user) return;

  const {compId,branchId}=req.user;
  const {Limit,page,search=""}=req.query;
  const Limitnum=Number(Limit);
  const offset= Number(page-1)*Limitnum;
  

  try{

    let query=` SELECT ln.loan_id, ln.company_id, ln.branch_id, ln.client_id, ln.client_name,
       ln.client_address, ln.client_contact,ln.guarantor_name, ln.guarantor_address,ln.guarantor_contacts,ln.amount_given,
        ln.Balance, ln.DailyInstallment,ln.amountAfterOfficeCharge, ln.chargeAmount,
         ln.totalpay, ln.status,ln.loan_closingDate,ln.pay_frequency,ln.security_name FROM loan ln WHERE ln.company_id=? AND ln.branch_id=?  `
      
          const params=[compId,branchId];
            const searchValue=`%${search}%`
          
            if(search){
              query+=` AND (ln.client_name LIKE ? OR ln.loan_id= ?)`;
              params.push(searchValue,searchValue);

            }

      

          query +=` ORDER BY ln.id DESC LIMIT ? OFFSET ? `
          params.push(Limitnum,offset);

     const [result] =await con.execute(query,params);


         if(result.length>0){
          let countparams=[compId,branchId];

          let query= `SELECT COUNT(*) AS TotalLoan FROM loan WHERE company_id=? AND branch_id=?`
          
          if(search){
           query+= ` AND (client_name LIKE ? OR loan_id= ?)`
            countparams.push(searchValue,searchValue);
          }
         const [countLoan]=await con.execute(query,countparams);
           

         const totalPage= Math.ceil(countLoan[0].TotalLoan/Limit);

         
         return res.status(200).json({
          loan:result,
          totalpage:totalPage,
          page,
          totalLoan:countLoan[0].TotalLoan
         })
         
         

         } 

         return res.status(404).json({size:0,messagekey:`error.data_not_found`});

  }
  catch(err){
   console.log(`Error in returnCurrentBranchLoans controller ${err.message}`) 
   return res.status(500).json({size:1,messagekey:'error.server_error'})
  }


}




const HandleSaveBorrowerInfo= async(req,res)=>{
   if(!req.user) return
    const {name,ninid,phone,client_address,client_B_Name,client_B_location,client_B_type}=req.body;
    const {compId,branchId}=req.user;
     let conn;
     
     const error={};
       try{
        conn=await con.getConnection();
        await conn.beginTransaction();

      const [verify]= await conn.execute(`
        SELECT 
   EXISTS ( SELECT 1 FROM client WHERE phone=? AND branch_id=?) AS phoneexist,
   EXISTS(SELECT 1 FROM client WHERE national_id=? AND branch_id = ?) AS ninidexist
        `,[phone,branchId,ninid,branchId]);


        if(verify[0].phoneexist){
          error.phone='client.phone_number_must_be_unique'
        }

        if(verify[0].ninidexist){
          error.ninid='client_ninid_must_be_unique'
        }
          

        if(Object.keys(error).length>0){
            await conn.rollback();
          return res.status(400).json({
            error
          })
        }

        const clientId=await GenerateClientId(conn);
      await conn.execute(`INSERT INTO client(client_id, national_id,
         company_id, branch_id, client_name,phone, client_address,
          bussiness_type, bussiness_location, client_bussinessName) 
         VALUES (?,?,?,?,?,?,?,?,?,?)`,[
         clientId,ninid,compId,branchId,name,phone,client_address,
         client_B_type,client_B_location,client_B_Name
         ])       

      await conn.commit();

        return res.status(200).json({success:true,messagekey:`success.client_registered`})

      
     
    }

    catch(err){
      if(conn) await conn.rollback();
      console.log(`Error in save Borrower information controller ${err.message}`)
      return res.status(500).json({success:false,messagekey:'error.servererror'})
    }finally{
      if(conn) await conn.release();
    }
} 



 const HandlePay= async(req,res)=>{
    if(!req.user) return
   
    const {compId,branchId,name}=req.user;
    const {paymentAmount,LoanId,client_name,clientId}=req.body;
    let conn;
    try{
    
      conn=await con.getConnection();
      await conn.beginTransaction();
      
      const paymentamountNum= Number(paymentAmount);
       const [loaninfo]= await conn.execute(`SELECT loan_id,Balance FROM  loan WHERE loan_id=?
         AND client_id=? AND branch_id=? AND company_id=? FOR UPDATE`,[LoanId,clientId,branchId,compId]);
      if(loaninfo.length===0){
        await conn.rollback();
        return res.status(400).json({success:false,messagekey:`error.loan_not_found`});
      }         
     
      const LoanBalance= Number(loaninfo[0].Balance)||0;

      const [loanSchedules]= await conn.execute(`
        SELECT loan_id,due_date,expected_amount,paid_amount,status,status_history FROM
         payment_schedule WHERE loan_id=? AND status IN('pending','partial_paid','overdue') 
         ORDER BY CASE WHEN due_date=CURRENT_DATE() THEN 1 WHEN due_date < CURRENT_DATE THEN 
         2 ELSE 3 END,due_date ASC FOR UPDATE`,[LoanId]);


         const installments=loanSchedules.map((sch)=>{
          const expected=Number(sch.expected_amount)||0;
          const paid= Number(sch.paid_amount)||0;
          const unpaidRemainingDueamount=Math.max(0,expected-paid)   
          return {
            ...sch,
            unpaidRemainingDueamount}

         })

     
         const Incompleteinstallment= installments.filter((sch)=>sch.unpaidRemainingDueamount>0);
         const today= new Date().toISOString().slice(0,10);
         const getDateOnly= (date)=>{
          return new Date(date).toISOString().slice(0,10);
         }
         const CurrentInstallment=Incompleteinstallment.filter((sch)=>getDateOnly(sch.due_date)===today);
         const OldInstallment=Incompleteinstallment.filter((sch)=>getDateOnly(sch.due_date)<today);
         const NextPendingInstallment= Incompleteinstallment.filter((sch)=>getDateOnly(sch.due_date)>today);

         OldInstallment?.sort((a,b)=>new Date(a.dueDate)  - new Date(b.due_date));
         NextPendingInstallment?.sort((a,b)=>new Date(a.due_date) - new Date(b.due_date))
       
         let RemainingPaymentAmount= paymentamountNum;
         let newLoanBalance=LoanBalance;
         const CurrentPaidInstallment= [];
         const OldPaidInstallmment= [];
         const advanceInstallment=[];

         if(CurrentInstallment.length>0 && RemainingPaymentAmount >0 &&
           CurrentInstallment.paid_amount===0){

          const installment=CurrentInstallment[0];
          const amountDue= CurrentInstallment[0].unpaidRemainingDueamount;
          const amountTopay=Math.min(RemainingPaymentAmount,amountDue);
          const newPaidamount=Number(installment.paid_amount||0)+amountTopay;

          const status= newPaidamount>=Number(installment.expected_amount) ? 'paid':'partial_paid'

          await conn.execute(`UPDATE payment_schedule SET paid_amount =?
             ,status= ?,status_History= ? WHERE loan_id=? AND due_date=?`,
             [newPaidamount,status,status,LoanId,installment?.due_date]);
             newLoanBalance=Math.max(0,newLoanBalance-amountTopay);   
             RemainingPaymentAmount-=amountTopay; 

                 CurrentPaidInstallment.push({
                LoanId:installment?.loan_id,
                PaidAmount:amountTopay,
                due_date:installment?.due_date,
                status:status                
              })   
         }

         
         if (OldInstallment.length>0 && RemainingPaymentAmount>0){
          for (let installment of OldInstallment){
            if(RemainingPaymentAmount <=0) break;
            const amountDue= installment.unpaidRemainingDueamount;
            const amountTopay=Math.min(RemainingPaymentAmount,amountDue)
            const newPaidamount=Number(installment.paid_amount||0)+amountTopay;
            const status=newPaidamount>=Number(installment.expected_amount) ? 'paid':'partial_paid';
            await conn.execute(`UPDATE payment_schedule SET paid_amount=?,status= ?
              WHERE  loan_id=? AND due_date=?`,[newPaidamount,status,LoanId,installment?.due_date])
            
              RemainingPaymentAmount-=amountTopay;

              newLoanBalance=Math.max(0,newLoanBalance-amountTopay);
                  newLoanBalance=Math.max(0,newLoanBalance - amountTopay);
             OldPaidInstallmment.push({
              LoanId:installment.loan_id,
              due_date:installment.due_date,
              PaidAmount:amountTopay,
              status:status             
             })
          }

         }
         
         if(NextPendingInstallment.length>0 && RemainingPaymentAmount> 0){
          for (const installment of NextPendingInstallment){
          if(RemainingPaymentAmount<=0) break;
           const amountDue=installment.unpaidRemainingDueamount;
            
          const amountTopay= Math.min(RemainingPaymentAmount,amountDue);
          const status= 'advance';
          const newPaidamount=Number(installment.paid_amount||0)+amountTopay;

          await conn.execute(`UPDATE payment_schedule SET paid_amount= ?
             ,status= ?,status_History= ?  WHERE loan_id= ? AND due_date= ?` ,
             [newPaidamount,status,status,LoanId,installment?.due_date]);
          
             RemainingPaymentAmount-=amountTopay;
             newLoanBalance=Math.max(0,newLoanBalance - amountTopay);
             advanceInstallment.push({
              LoanId:installment?.loan_id,
              due_date:installment?.due_date,
              PaidAmount:amountTopay,
              status:status             
             })
       
          }

         }


         await conn.execute(`UPDATE loan SET Balance= ? WHERE loan_id= ? AND branch_id=? AND company_id=?`,
          [newLoanBalance,LoanId,branchId,compId])

          await conn.execute(`INSERT INTO repayment(loan_id, company_id, branch_id, client_id,client_name, 
            client_amount ,payment_field, signed_by) VALUES (?,?,?,?,?,?,?,?)`,
            [LoanId,compId,branchId,clientId,client_name,paymentamountNum,'office',name])

            const [unpaidinstallment]= await conn.execute(`
              SELECT COUNT(*) AS total_unpaidInstallment
               FROM payment_schedule WHERE loan_id=? AND paid_amount < expected_amount`,[LoanId]);

               if(unpaidinstallment[0].total_unpaidInstallment===0){
                await conn.execute(`UPDATE loan SET status='paid' WHERE loan_id=? AND company_id=? AND branch= ?`,
                  [LoanId,compId,branchId]);
               }
          

         
        await conn.commit();
       
        return res.status(200).json({
          succes:true,
          messagekey:`success.payment_completed`,
          response:{
            CurrentPaidInstallment,
             OldPaidInstallmment,
             advanceInstallment
          }})
      

    }

    catch(err){
    if(conn) await conn.rollback();
     console.log(`Error in HandlePaycontroller ${err.message}`)
     return res.staus(500).json({success:false,messagekey:`error.servererror`});
    }finally{
      if(conn) await conn.release();
    }
 }


 const FetchRequestedPayments=async(req,res)=>{
  if(!req.user) return
   const {compId,branchId}=req.user;

   const {period}=req.query;
   let DateCondition=''

  try{

    switch(period){
    case 'today':DateCondition=`r.date>=CURRENT_DATE() AND r.date < CURRENT_DATE()+INTERVAL 1 DAY`
     break;
     case 'yesterday':DateCondition=`r.date >=CURRENT_DATE()- INTERVAL 1 DAY AND r.date < CURRENT_DATE()`
     break;
    case 'last7days':DateCondition=`r.date >=DATE_SUB(CURRENT_DATE(),INTERVAL 6 DAY) AND r.date< CURRENT_DATE()+INTERVAL 1 DAY`
    break;
   case'lastmonth':DateCondition=`r.date >= DATE_FORMAT(CURRENT_DATE() - INTERVAL 1 MONTH, '%Y-%m-01') AND r.date < DATE_FORMAT(CURRENT_DATE(), '%Y-%m-01')`
    break;   
   
   
  }
     
    
    const [result]=await con.execute(`
      SELECT r.client_id, r.client_name, r.client_amount, r.date,
       r.signed_by,r.status,r.payment_field,
      l.DailyInstallment,l.Balance FROM repayment r INNER JOIN loan 
      l ON l.loan_id=r.loan_id WHERE r.company_id=? AND r.branch_id=? AND  
       ${DateCondition}`,[compId,branchId])

       if(result.length>0){
        return res.status(200).json(result);
       } else{
       return res.status(404).json({size:0,
        period:period, 
        messagekey:`error.payment_not_found`});
         
       }


  }
  catch(err){
    console.log(`Error in FetchTodaypayment controller ${err.message}`)
    return res.status(500).json({size:1,
      period:period,
      messagekey:'error.servererror'})
  }
 }



 const FetchFieldPayment= async(req,res)=>{
     const {compId,branchId}=req.user;
   
    let {search="",period,limit,page}=req.query;
    let params=[compId,branchId];
    let searchValue= `%${search}%`
    const Limitnum=Number(limit);
    const offset=Number(page-1)*Limitnum;


       
    try{
      let query= `SELECT r.loan_id, r.client_id,
       r.client_name, r.client_amount,r.date, r.status,l.Balance
        FROM repayment r INNER JOIN loan l ON l.loan_id=r.loan_id WHERE r.company_id=? AND r.branch_id=? 
       AND r.payment_field='field'`

     let countquery=`SELECT COUNT(*) AS total_field_payment FROM repayment
     WHERE company_id=? AND branch_id=? AND payment_field='field'`;




     if(search){
       query+=` AND(r.client_name LIKE ? OR r.client_id LIKE ?)`
       countquery+=` AND(client_name LIKE ? OR client_id LIKE ?)`
       params.push(searchValue,search)
     }
     
     query+=' ORDER BY r.id DESC LIMIT ? OFFSET ?'
     params.push(Limitnum,offset);


      const [result]= await con.execute(query,params);
     if(result.length>0){
      const countparams=[compId,branchId]
      if(search ){
        countparams.push(searchValue,search);
      }

         let [totalPayment]= await con.execute(countquery,countparams)
           let [total_field_collected]=await con.execute(`
            SELECT COALESCE(SUM(client_amount),0) AS totalcollected
             FROM repayment WHERE payment_field='field'`);
         const totalPages=Math.ceil(totalPayment[0]?.total_field_payment/Limitnum);

          
         

        return res.status(200).json({
          field_payment:result,
          totalPage:totalPages,
          totalfieldpayment:totalPayment[0].total_field_payment,
          TotalCollected:total_field_collected[0].totalcollected
                    
        })
          
     }
     else{
 
     return res.status(404).json({size:0,messagekey:'error.field_payment_notfound'})

     }




    }
    catch(err){
      console.log(`Error in fetch field payment controller ${err.message}`);
      return res.status(500).json({size:1,messagekey:'server.servererror'});
    }
 }

  
 const FetchUnpaidHistory= async(req,res)=>{
  if(!req.user) return

  const {compId,branchId}=req.user;
  const {limit,page,search}=req.query;
  const Limitnum=Number(limit);
  const offset=Number(page-1)*Limitnum;

  let searchValue=`%${search}%`

  const params=[compId,branchId];
  

  try{
    let query= `SELECT ln.loan_id,ln.Balance,cl.client_name,ln.client_id,
    cl.phone,cl.client_address,SUM(CASE WHEN ps.status='overdue' THEN 1 ELSE 0 END) 
    AS unPaidwindowCount,SUM(CASE WHEN ps.status='partial_paid' THEN 1 ELSE 0 END) 
    AS partialPaymentCount,ps.status FROM payment_schedule ps INNER JOIN loan ln ON ln.loan_id=ps.loan_id
     INNER JOIN client cl ON ln.client_id=cl.client_id WHERE ln.company_id= ? AND ln.branch_id=?
     AND ps.status IN('overdue','partial_paid')`;

     if(search){
      query+=` AND (LOWER(cl.client_name) LIKE LOWER(?) OR CAST(ln.loan_id AS CHAR) LIKE ? )`
        params.push(searchValue,searchValue);
     }

     query+=`GROUP BY ln.loan_id ORDER BY ln.id ASC LIMIT ? OFFSET ?`
     params.push(Limitnum,offset);

     
     const [result]= await con.execute(query,params);
     if(result.length>0){
      let countparams=[compId,branchId] 
      let  countquery= `SELECT COUNT(*) AS TotalRecord FROM (
      SELECT ln.loan_id FROM payment_schedule ps INNER JOIN loan ln
      ON ps.loan_id=ln.loan_id INNER JOIN client cl ON cl.client_id=ln.client_id
      WHERE ln.company_id=? AND ln.branch_id=? AND ps.status IN('partial_paid','overdue')
      `
     if(search){
      countquery+=` AND(LOWER(cl.client_name) LIKE LOWER(?) OR cl.client_id LIKE ? OR ln.loan_id LIKE ?)`;
      countparams.push(searchValue,search,searchValue);
     }

     countquery+=`GROUP BY ln.loan_id) AS groupedLoan`
   
     const [countResult]=await con.execute(countquery,countparams)
      
     const TotalRecord= Number(countResult[0].TotalRecord)
     const totalPages= Math.ceil(TotalRecord/Limitnum);

     return res.status(200).json({
      response:result,
      totalPages:totalPages,
      TotalRecord:TotalRecord

     })
     
     

      }

     return res.status(404).json({size:0,messagekey:`error.unpaid_data_notfound`})
    
 }

  catch(err){
    console.log(`Error in return unpaidHistorycontroller ${err.message}`)
    return res.status(500).json({size:1,messagekey:`error.servererror`})
  }
 }

 const HandleReturnCurrentCashierProfile= async(req,res)=>{
  if(!req.user) return
   const {compId,branchId,userId}=req.user;
  try{
      const [result]= await con.execute(`SELECT c.cashier_name, c.cashier_contact, 
      c.cashier_email, c.cashier_location, c.status,c.created_at,c.updated_at,
      b.location,cmp.company_name,u.names,u.profile_photo,u.role FROM cashier c INNER JOIN branch b ON b.branch_id=c.branch_id 
       INNER JOIN  company cmp ON c.company_id=c.company_id INNER JOIN users u ON u.user_id=c.cashier_id
        WHERE c.company_id=? AND  c.branch_id=? AND c.cashier_id=? GROUP BY c.company_id,c.branch_id`,[compId,branchId,userId]);
       
        if(result.length!==0){
        return res.status(200).json(result);
      }    
  }
  catch(err){
    console.log(`Error in HandleReturn current cashier information`,err.message);
    return res.status(500).json({size:1,messagekey:`error.servererror`})
  }
 }

 const CashierProfileUpdate= async(req,res)=>{
  if(!req.user) return
  const {compId,branchId,userId}=req.user;
  const {email,names,location,Contact}=req.body;
  const file= req.file ? req.file.filename:null;
  let conn;
  const error={};

  try{
    conn=await con.getConnection();

    await conn.beginTransaction();
   const now=new Date();

    const [exist]=await conn.execute(`SELECT 
   EXISTS(SELECT 1 FROM cashier WHERE cashier_contact=? AND cashier_id!= ?) AS inCashierexist, 
 EXISTS(SELECT 1 FROM users WHERE  phone=? AND user_id!= ?) AS inUserexist`,
 [Contact,userId,Contact,userId])

 if(exist[0].inCashierexist===1||exist[0].inUserexist===1){
  error.Contact='cashier.phone_number_must_be_unique';
 }


 if(Object.keys(error).length>0){
  return res.status(400).json({
    error
  })
 }

    await conn.execute(`UPDATE cashier SET cashier_name=?,cashier_contact=?,cashier_email=?,cashier_location=?,
       updated_at=? WHERE  company_id=? AND branch_id=? AND cashier_id=?`,
       [names,Contact,email,location,now,compId,branchId,userId]);

       await conn.execute(`UPDATE users SET names=?,email=?,phone=?,profile_photo=COALESCE(?,profile_photo),updated_at=?
         WHERE company_id=? AND branch_id=? AND user_id=?`,[names,email,Contact,file,now,compId,branchId,userId]);  


    await conn.commit();

   return res.status(200).json({sucess:true,messagekey:`success.cashier_profile_update_success`})    
       }
  catch(err){
   if(conn) await conn.rollback();  
   console.log(`Error in CashierUpdateProfilecontroller ${err.message}`)  
   return res.status(500).json({success:false,messagekey:`error.servererror`})

  } finally{
    if(conn) await conn.release();
  }
 }



 const HandleRequestNewLoan=async(req,res)=>{
  const {clientID,Loanamount,guarantor,guarantorContact,guarantorAddress}=req.body;
  let conn;
  const error= {};
  try{
    conn=await con.getConnection();
    await conn.beginTransaction();
   
    const [isIdexist]= await conn.execute(`SELECT client_id FROM client WHERE client_id=? LIMIT 1`,[clientID]);
    if(isIdexist.length===0){
      error.clientID=`client.Invalid_identity`;
    }
    if(Object.keys(error).length>0){
      return res.status(400).json({error});
    }
      
    const [currInfo]= await conn.execute(`
     SELECT c.client_id,c.company_id, c.branch_id, c.client_name,c.phone,c.client_address,
      c.bussiness_type,c.bussiness_location, c.client_bussinessName, 
      COALESCE(COUNT(l.loan_id),0) AS userActiveLoan,b.branch_name 
     FROM branch b INNER JOIN client c ON b.branch_id=c.branch_id  LEFT JOIN loan l ON c.client_id=l.client_id AND l.status='active'
     WHERE c.client_id=? GROUP BY c.client_id LIMIT 1
       `,[clientID]);

       const data=currInfo[0]
  
    
       await conn.execute(`INSERT INTO demand(company_id, branch_id, 
        client_id, client_name, contact, amount, businesstype, businessName,
         businesslocation, loan_taken, client_location,guarantor, guarantor_contact, guarantor_address)
          VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
          [
            data.company_id,data.branch_id,data.client_id,data.client_name,data.phone,Loanamount,data.bussiness_type
            ,data.client_bussinessName,data.bussiness_location,data.userActiveLoan,data.client_address,guarantor,guarantorContact,
            guarantorAddress
          ])




    await conn.commit();

    return res.status(200).json({success:true,
      messagekey:`newLoan_request_submited`,
      clientName:data.client_name,
      branchName:data.branch_name

      
     })

  }

  catch(err){
    if(conn) await conn.rollback();
    console.log(`Error in Request new Loan controller${err.message}`)
    return res.status(500).json({success:false,messagekey:`error.servererror`});
   
  } finally{
    if(conn) await conn.release()
  }
 }


 const GetLoanHistory= async(req,res)=>{
   const {search}=req.query; 
   let searchValue=`%${search.trim()}%`
   const error={};
     try{     

      if(!search){
       error.borrowername='error.search_query_required'
      }

        if(Object.keys(error).length>0){
        return res.status(400).json({error});
       }

        const [isExist]= await con.execute(`SELECT client_name,client_id,branch_id 
          FROM client WHERE LOWER(client_name) LIKE LOWER(?) `,[searchValue]);

           if(isExist.length ===0 ){
       return res.status(404).json({size:0,messagekey:`error.No_match_result`});
       }
       

    console.log(JSON.stringify(isExist,null,5))
      

    
  

   }


   catch(err){

   }


 }

 const MyRequest= async(req,res)=>{

  const error= {};
  const {phoneNum}=req.body;

   try{

  if(!phoneNum?.trim()) {
    error.phoneNum='error.phone_num_required'
  }

  if(phoneNum?.trim().length < 10 ||phoneNum?.trim().length > 10){
    error.phoneNum='error.phone_numlength'
  }
   
  if(Object.keys(error).length > 0){
    return res.status(400).json({error:error});
  }

    const [result] =await con.execute(
      `SELECT dm.client_name ,dm.contact, dm.amount, dm.businesstype,dm.businessName, 
      dm.businesslocation, dm.client_location, dm.status, dm.guarantor, 
      dm.guarantor_contact, dm.guarantor_address,dm.created_at,b.branch_name
       FROM demand dm INNER JOIN branch b ON dm.branch_id=b.branch_id WHERE contact=? 
        GROUP BY dm.branch_id ORDER BY dm.created_at DESC `,[phoneNum.trim()]);

       if(result.length===0){
        return res.status(404).json({size:0,messagekey:`error.no_requests_found`})
       }

        return res.status(200).json(result);

  }
  

  catch(err){
   console.log(`Error in Myrequest Controller ${err.message}`);
   return res.status(500).json({size:1,messagekey:`error.servererror`});

  }
 }



 const FetchCurrentDemand= async(req,res)=>{
  if(!req.user) return
  const {compId,branchId}=req.user;
  const {page,limit}=req.query;

  const offset= Number(page-1)*Number(limit);
  try{
    
    const [result]=await con.execute(`SELECT client_id,client_name, contact,businesstype, businessName,amount, 
      businesslocation, loan_taken, client_location,status, guarantor, guarantor_contact,
       guarantor_address,created_at FROM demand WHERE company_id=? AND branch_id=? LIMIT ? OFFSET ?`,
       [compId,branchId,Number(limit),offset]);
       
       if(result.length>0){
        const [countTotaldemand]=await con.execute(`SELECT COUNT(*) AS totalDemand FROM 
          demand WHERE company_id=? AND branch_id=?`,[compId,branchId]);

          const totalpage= Math.ceil(countTotaldemand[0].totalDemand/limit);
        return res.status(200).json({
          totalPage:totalpage,
          Totaldemand:countTotaldemand[0].totalDemand,
          demand:result
        });
       }

       return res.status(404).json({size:0,messagekey:`error.demand_not_found`})

  }

  catch(err){
    console.log(`Error in FetchCurrentDemand ${err.message}`);
    return res.status(500).json({size:1,messagekey:`error.servererror`})
}
 }

 const FetChOverLoanedHistory= async(req,res)=>{
  if(!req.user) return
  const {compId,branchId}=req.user;
  const {search,page,limit}=req.query;
   const Limitnum=Number(limit)
  const offset= Number(page-1)*Limitnum;
   

  try{

 const params=[compId,branchId]
 const searchValue=`%${search}%`
  let query=`SELECT ln.loan_id,ln.client_name,ln.client_id,ln.amount_given,ln.status,ps.due_date,ps.status_History 
  ,ps.paid_amount,ps.status AS payment_status,ps.expected_amount FROM  payment_schedule ps INNER JOIN loan ln ON ln.loan_id=ps.loan_id WHERE
   ln.company_id=? AND ln.branch_id=? AND ln.status IN ('paid')`
 
   if(search){
        query+=` AND LOWER(ln.client_name) LIKE LOWER(?)`
        params.push(searchValue);
        
      }

 
 query+=` GROUP BY ln.loan_id ORDER BY ln.id ASC LIMIT ? OFFSET ?`
 params.push(Limitnum,offset);

   let [result]= await con.execute(query,params);
  
    if(result.length>0){
   let GroupOverLoaned= {};
   const countParams=[compId,branchId];
   let CountQuery= `SELECT COUNT(loan_id) AS totalRecord FROM loan ln WHERE company_id=? AND branch_id=? AND status IN('paid')`;
    if(search){
      CountQuery+=`AND LOWER(ln.client_name) LIKE LOWER(?)`;
      countParams.push(searchValue);
    }
    
    const [countResult]=await con.execute(CountQuery,countParams);
    
    result.forEach((row)=>{
     const clientId=row.client_id
     if(!GroupOverLoaned[clientId]){
      GroupOverLoaned[clientId]={
        client_id:row.client_id,
        client_name:row.client_name,
        totalLoanTaken:0,
        lastloanTaken:null,
        loans:[],
        loanMap:{}
      }
     }

     let client= GroupOverLoaned[clientId];
      
     if(!client.loanMap[row.loan_id]){
      client.loanMap[row.loan_id]={
      loanId:row.loan_id,
      Loanamount:row.amount_given,
      loanstatus:row.status,
      schedules:[],
      overdueHistory:0,
      PartialPaymentHistory:0
      }

      client.loans.push(client.loanMap[row.loan_id])
      
     }

     const loan=client.loanMap[row.loan_id];

     if(row.due_date!==null && row.status_History!=='pending'){
      loan.schedules.push({
        due_date:row.due_date,
        expected_amount:row.expected_amount,
        status_history:row.status_History,
        amount_paid:row.paid_amount,
        payment_status:row.payment_status

      })

           
     }     


   })

        Object.values(GroupOverLoaned).forEach((client)=>{
        client.loans.forEach((loan)=>{
          const schedule= loan.schedules;
          schedule.forEach((sc)=>{
            const status=sc?.status_history;
            if(status?.toLowerCase()==='overdue'){
              loan.overdueHistory++;
            }
            if(status?.toLowerCase()==='partial_paid'){
              loan.PartialPaymentHistory++;
            }
           })
        })

        client.totalLoanTaken=client.loans.length;
        client.lastloanTaken=client.loans[0]||null;

      })

const FinalData=Object.values(GroupOverLoaned).map(client=>({


client_id:client.client_id,
client_name:client.client_name,
LastLoanTaken:client.totalLoanTaken,
LastLoan:client.lastloanTaken,
loans:client.loans,



}))   

   const totalOverLoan= countResult[0].totalRecord;
   const totalPages= Math.ceil(totalOverLoan/Limitnum);

 return res.status(200).json(
  {
    response:FinalData,
    totalPage:totalPages,
    totalRecord:totalOverLoan

  }
 ); 
  
}

return res.status(404).json({size:0,messageKey:`error.overloaned_notfound`});

    



  }

  catch(err){
    console.log(`Error FetchOverLoanedController ${err.message}`);
    return res.status(500).json({size:0,messagekey:`server.servererror`});
  }
 }



 const HandleCrossSearchBorrowerRecord= async(req,res)=>{
    if(!req.user) return;

      const {searchQuery}= req.query;
      const {compId}=req.user;
      const  error={};
      
  try{
     
    if(!searchQuery){
     error.query=`client.search_query _required`;
     return res.status(400).json({error:error})
    }


    const [client] =await con.execute(`SELECT client_id,client_name,phone,client_address,national_id  FROM client WHERE
       LOWER(TRIM(client_name))=LOWER(TRIM(?)) OR national_id=?`,
       [searchQuery,searchQuery]);



   if(client.length===0){
     return res.status(404).json({isSearchFound:false,messagekey:`error.search_record_not_found`});
   }
   

    const clientIds= client.map((row=>row.client_id));
    const query=`SELECT 
           COUNT(DISTINCT cl.company_id) AS FoundIn, 
           SUM(CASE WHEN ln.status='active' THEN ln.amount_given ELSE 0 END) 
            AS TotalactiveLoan_amount , SUM(CASE WHEN ln.status='active' THEN 1 ELSE 0 END)
             AS activeLoans , SUM(CASE WHEN ln.status='paid' THEN 1 ELSE 0 END ) AS completed_loans,
             SUM(CASE WHEN ln.status='active' THEN ln.Balance ELSE 0 END) AS outstandingactiveLoanBalance
              FROM client cl LEFT JOIN loan ln ON ln.client_id=cl.client_id WHERE 
              cl.client_id IN(?)`;
        
         const LoanInfoquery=`SELECT ln.loan_id,ln.amount_given, ln.Balance,ln.client_name,
          ln.guarantor_name,ln.guarantor_contacts,ln.status,b.branch_name, cmp.company_name,COALESCE(r.repaidPerLoan,0) AS TotalRepaid,ps.due_date,ps.expected_amount,
          ps.paid_amount,ps.status AS schedule_status,ps.status_History FROM loan ln INNER JOIN company cmp ON cmp.company_id=ln.company_id 
           INNER JOIN branch b ON b.branch_id=ln.branch_id INNER JOIN payment_schedule ps 
           ON ps.loan_id=ln.loan_id LEFT JOIN (
          SELECT loan_id,SUM(client_amount) AS repaidPerLoan FROM repayment GROUP BY loan_id) AS 
          r ON ln.loan_id=r.loan_id
         WHERE ln.client_id IN(?)`


    const [stats]=await con.query(query,[clientIds]);
    const  [LoanHistory]= await con.query(LoanInfoquery,[clientIds]) 

    let GroupedLoanInfo= {};

    let uniquePhonesnum=[...new Set(client.map(c=>c.phone).filter(Boolean))]; 
    let uniqueAddress=[...new Set(client.map(c=>c.client_address).filter(Boolean))]
    let uniqueNames=[...new Set(client.map(c=>c.client_name ? c.client_name.toLowerCase().trim():'').filter(Boolean))]
  
     LoanHistory.forEach((ln)=>{
     let  LoanId= ln.loan_id;
     if(!GroupedLoanInfo[LoanId]){
         GroupedLoanInfo[LoanId]={
          LoanId:ln.loan_id,
          clientName:ln.client_name,
          guarantor:ln.guarantor_name,
          guarantor_contacts:ln.guarantor_contacts,
          company_name:ln.company_name,
          TotalRepaidPerLoan:Number(ln.TotalRepaid).toFixed(2),
          amount_given:ln.amount_given,
          loan_balance:ln.Balance,
          branch:ln.branch_name,
          Loanstatus:ln.status,
         schedules:[],
    
         }     
     }


     const loan= GroupedLoanInfo[LoanId];
         if(ln.due_date!==null&&ln.due_date!==undefined&&ln.schedule_status.toLowerCase() !=='pending'){
       loan.schedules.push({
        dueDate:ln.due_date,
        expected_amount:Number(ln.expected_amount).toFixed(2),
        paid_amount:Number(ln.paid_amount).toFixed(2),
        status:ln.schedule_status,
        statusHistory:ln.status_History

       })
     }
        

     })





   const FinalResponse= {
     ninId:client[0].national_id,
     clientName:uniqueNames,
     clientAddress:uniqueAddress,
     phone:uniquePhonesnum,
     stats:stats[0]||{},
     LoanHistory:Object.values(GroupedLoanInfo)
   }


   return res.status(200).json(FinalResponse);

  }
  catch(err){
    console.log(`Error in crossSearchBorrowerRecord ${err.message}`);
    return res.status(500).json({size:1,messagekey:`error.servererror`});
  }
   

 }






const HandleUploadCollateral=async(req,res)=>{
  if(!req.user) return
      const file= req.file? req.file.filename:null
     const {LoanId,clientId,client_name,collateral_name}=req.body;
     const {compId,branchId}=req.user;
  let conn;
  try{
   conn= await con.getConnection();
   await conn.beginTransaction();

   const [isexistinstock]=await conn.execute(`SELECT EXISTS(SELECT  1 FROM stock  WHERE loan_id=?)AS loanExist`,[LoanId])   
    if(isexistinstock[0].loanExist===1){
      return res.status(400).json({succes:false,messagekey:`error.collateral_alreadyuploaded`})
    }
   await con.execute(`UPDATE loan SET sec_pic=? WHERE  loan_id=? AND client_id=? `,[file,LoanId,clientId]);
   
   await conn.execute(`INSERT INTO stock(company_id, branch_id, client_id,loan_id,
     client_name, security_name, picture) VALUES (?,?,?,?,?,?,?)`,
     [compId,branchId,clientId,LoanId,client_name,collateral_name,file])

     await conn.execute(`INSERT INTO collateral_stocknotification
      ( company_id, branch_id, collateralname, client_Id,loan_id) VALUES (?,?,?,?,?)`,[compId,branchId,collateral_name,clientId,LoanId])

  await conn.commit();

  return res.status(200).json({success:true,messagekey:`success.upload_collateral_done`})


  }

 catch(err){
  if(conn) await conn.rollback();
    console.log(`Error in upload collateral picture controller ${err.message}`)
    return res.status(500).json({success:false,messagekey:`error.servererror`});
 } finally{
  if(conn) await conn.release();
 }

}


const FetchCurrentstockinfo= async(req,res)=>{
   
  const {limit,page,searchQuery}=req.query;
  const {compId,branchId}=req.user;
   const limitNum= Number(limit);
   const offSet= Number(page-1)*limitNum;
   const searchPartener=`%${searchQuery}%`; 

   const Params= [compId,branchId];

  try{

    let query= `SELECT loan_id,client_id, client_name, security_name, picture, released_date, status,
     collateral_registered_at FROM stock WHERE company_id=? AND branch_id=? AND status IN('instock') `
   
     if(searchQuery){
      query+=` AND (TRIM(loan_id) LIKE TRIM(?) OR LOWER(TRIM(client_name)) LIKE (LOWER(TRIM(?)))) `
      Params.push(searchPartener,searchPartener);
     }

     query+=` ORDER BY id DESC  LIMIT ? OFFSET ?`
     Params.push(limitNum,offSet);
    
     const [result]= await con.execute(query,Params) 
      if(result.length>0){
        const countParams=[compId,branchId];
        let countquery= `SELECT COUNT(*) AS totalRecord FROM stock WHERE company_id=? AND branch_id=? AND status IN('instock')`;
           if(searchQuery){
        countquery+=` AND (TRIM(loan_id) LIKE TRIM(?) OR LOWER(TRIM(client_name)) LIKE (LOWER(TRIM(?))))`
        countParams.push(searchPartener,searchPartener);
            
        }
        
        const [[countResult]]=await con.execute(countquery,countParams);
        const totalRec= countResult.totalRecord;
      
        const totalPage= Math.ceil(totalRec/limitNum);
       
        return res.status(200).json({
          response:result,
        totalPage:totalPage,
        totalRecord:totalRec
        })
       


      }
   

      return res.status(404).json({size:0,messagekey:`error.stock_info_not_found`});
 
  }

  catch(err){
    console.log(`Error in FetchCurrentStockinfo controller ${err.message}`);
    return res.status(500).json({size:1,messagekey:`error.servererror`});
  }
}


const HandleReleaseCollateral= async(req,res)=>{
  
  const {LoanId,collateral_name,clientId}=req.params;
  const {compId,branchId}=req.user;
   
  let conn;

  try{
   
    conn= await con.getConnection();
     
    conn.beginTransaction();
     
    await conn.execute(`UPDATE stock SET status='released' WHERE loan_id=?`,[LoanId]);
    await conn.execute(`INSERT INTO collateral_stocknotification
      (company_id,branch_id,collateralname, client_Id, loan_id, collateral_status) VALUES (?,?,?,?,?,?)`,
      [compId,branchId,collateral_name,clientId,LoanId,'released']);
    
   await conn.commit();
    
   return res.status(200).json({sucess:true,messagekey:`success.collateral_released`});

  }

  catch(err){

    if(conn) await conn.rollback();
    console.log(`Error in handleRelease collateral controller ${err.message}`);
    return res.status(500).json({success:false,messagekey:`error.servererror`});
  }
  finally{
    if(conn) await conn.release();
  }
}



const HandleAddCashSent= async(req,res)=>{
  if(!req.user) return
    const {compId,branchId}=req.user;
    const {To,amount}=req.body;


    let conn;
    let notificationMessagekey=`notication.you_have_receive_amount`


  try{
     
    conn=await con.getConnection();

    await conn.beginTransaction();
   
    await conn.execute(`
      INSERT INTO operations(company_id, receiver_branch_id, sender_branch_id, amount)
       VALUES (?,?,?,?)`,
      [compId,To,branchId,amount]);

      await conn.execute(`INSERT INTO cashier_notification
        ( branch_id, message, notification_title, notification_type) VALUES (?,?,?,?)`,
         [To,notificationMessagekey,'notification.receipt','branch_operation']);
       

    await conn.commit();
    
     return res.status(200).json({succes:true,messagekey:`success.add_cash_sent_success`})

  }


  catch(err){
    if(conn) await conn.rollback();
    console.log(`Error in handleSendCashTocontroller ${err.message}`)
    return res.status(500).json({succes:false,messagekey:`error.add_cash_sent_failed`});
  }finally{
    if(conn) await conn.release();
  }
}


const FetchBranchCashSentHistory=async (req,res)=>{
  if(!req.user) return
  const {compId,branchId}=req.user;
  const {Limit,page}=req.query;
  const LimitNum=Number(Limit);
  const Offset= Number(page-1)*LimitNum;
  try{
   
    const [result]= await con.execute(`SELECT op.amount,op.op_status, op.create_at,
      recv.branch_name AS receiver,sender.branch_name AS sender FROM operations
       op INNER JOIN branch recv ON recv.branch_id=op.receiver_branch_id INNER JOIN branch sender ON
       sender.branch_id=sender_branch_id WHERE sender.branch_id=? LIMIT ? OFFSET ?`,[branchId,LimitNum,Offset])
    
       if(result.length>0){
        const [[countTotalResult]]=await con.execute(`SELECT COUNT(*) AS totalRecord FROM operations WHERE sender_branch_id=?`,[branchId])
         const totalPages= Math.ceil(countTotalResult.totalRecord/LimitNum);

        return res.status(200).json({
          response:result,
          totalPages:totalPages
        });
    }

       return res.status(404).json({size:0,messagekey:`error.cash_sent_history_not found`})


  }

  catch(err){
    console.log(`Error In FecthBranchCashSentHistory ${err.message}`);
    return res.status(500).json({size:1,messagekey:`error.servererror`});
  }
}


const FetchBranchCashReceipt= async(req,res)=>{
  if(!req.user) return
  const {compId,branchId}=req.user;
  const {Limit,page}=req.query;
  const LimitNum= Number(Limit);
 
  const Offset=Number(page-1)*LimitNum;

  try{

    const [result]= 
    await con.execute(`SELECT op.amount,op.op_status,op.create_at,op.received_at,b.branch_name AS sender FROM 
      operations op INNER JOIN branch b ON b.branch_id=op.sender_branch_id WHERE op.receiver_branch_id=? LIMIT ? OFFSET ?`,[branchId,LimitNum,Offset]);
      
      if(result.length>0){
        const [[countTotalResult]]= await con.execute('SELECT COUNT(*) AS TotalRecord FROM operations WHERE receiver_branch_id=?',[branchId]);
        const totalPages= Math.ceil(countTotalResult.TotalRecord/LimitNum);
        return res.status(200).json({
           totalPages:totalPages,
           response:result
        }
          
        );
       }

       

       return res.status(404).json({size:0,messagekey:`error.cash_reciept_history_not found`})
 
  }

  catch(err){
   console.log(`Error in FetchBranchCashReceipt ${err.message}`,)
   return res.status(500).json({size:1,messagekey:`error.servererror`});
  }
}


const FetchBranchNotification = async (io, socket) => {

  const { branchId, compId } = socket.user;

  socket.on('branch-notification', async () => {

    try {

      const [notification] = await con.execute(
        `SELECT status, created_at, message, Notification_type,notification_title
         FROM cashier_notification
         WHERE branch_id = ?`,
        [branchId]
      );

      if (notification.length===0) {
     socket.emit('notification-not-found', {size: 0,messagekey: 'error.notification-not-found'});

      } 
      else{
        socket.emit('branch-notification-result', notification);
      
      }



    } catch (err) {

      console.error(`Error in FetchBranchNotificationController ${err.message}`,);
      socket.emit('fetch-notification-err', {size: 1,messagekey: 'error.servererror'});

    }

  });

};


const FetchStockNotification= async (io,socket)=>{

  let {compId,branchId}=socket.user;
  
  socket.on('branch-stock-notification',async()=>{
    try{
    const [notification]= await con.execute(`SELECT cltn.collateralname, cltn.loan_id,cltn.collateral_status,
       cltn.status,cl.client_name FROM collateral_stocknotification cltn INNER JOIN
        client cl ON cl.client_id=cltn.client_Id 
         WHERE cltn.company_id=? AND cltn.branch_id =? AND cltn.status IN('unread') GROUP BY loan_id`,[compId,branchId])


         if(notification.length===0){
          socket.emit('stock-notification-not-found',{size:0,messagekey:`error.stock-notification-not-found`})
         }
      else{
          socket.emit('stock-notification-result',notification);
    
     }


    }

    catch(err){
      console.log(`Error in FecthStockNotification Controller ${err.message}`);
      socket.emit('fetch-stock-notification-error',{size:1,messagekey:`error.servererror`});
    }
  })


}




const FetchClientRecords= async(req,res)=>{
 if(!req.user) return
  const {clientId}=req.query;
   const groupLoanResultInfo= {};
  try{
    let query= `SELECT cl.client_name,COALESCE
    ( SUM(CASE WHEN ln.status='active' THEN ln.amount_given ELSE 0 END),0 )
      AS ActiveLoanPrinciple, COUNT(ln.loan_id) AS Loancount,
       COALESCE (SUM(CASE WHEN ln.status='active' THEN ln.Balance ELSE 0 END),0) 
       AS totalRemainingActiveBalance, COALESCE(SUM(CASE WHEN ln.status='active'
        THEN ln.DailyInstallment ELSE 0 END),0) AS totalDailyInstallment
     FROM loan ln INNER JOIN client cl ON cl.client_id=ln.client_id WHERE ln.client_id=?
      GROUP BY ln.client_id`

     const [statsResult]= await con.execute(query,[clientId]);

     const LoanInfoHistoryQuery=`SELECT ln.loan_id,ln.amount_given,ln.Balance,ln.totalpay,
     ln.guarantor_name,ln.guarantor_contacts,ps.due_date,ps.expected_amount,ps.paid_amount,
     ps.status AS scheduleStatus,ps.status_History FROM payment_schedule ps INNER JOIN 
     loan ln ON ln.loan_id=ps.loan_id WHERE ln.client_id=?`;
     const [LoanResult]=await con.execute(LoanInfoHistoryQuery,[clientId]); 
     LoanResult.forEach((result)=>{
      const Key=`${result.loan_id}`
      if(!groupLoanResultInfo[Key]){
       groupLoanResultInfo[Key]={
        LoanId:result.loan_id,
        LoanAmount:result.amount_given,
        balance:result.Balance,
        totalPay:result.totalpay,
        guarantor:result.guarantor_name,
        guarantor_contacts:result.guarantor_contacts,
        schedules:[]
       }
     
        }
     const LoanInfo = groupLoanResultInfo[Key];    
      if(result.due_date&&result.scheduleStatus?.toLowerCase()!=='pending'){
            LoanInfo.schedules.push({
              due_date:result.due_date,
              expected_amount:result.expected_amount,
              paid_amount:result.paid_amount,
              status:result.scheduleStatus,
              statusHistory:result.status_History
            })
       }
     })
     const LoanHistory=Object.values(groupLoanResultInfo);
          return res.status(200).json({
      stats:statsResult,
      Loaninfo:LoanHistory
     })

  }

  catch(err){
    console.log(`Error in FetchClientRecordController ${err.message}`);
    return res.status(500).json({size:1,messagekey:`error.servererror`})
  }
}


const TrackOverDueInstallmentANDReminderBorrower =async()=>{
  try{

    //   const [Installments]= await con.execute(`SELECT loan_id,due_date,expected_amount 
    // FROM payment_schedule WHERE due_date < CURRENT_DATE() 
    // AND status IN ('pending')`);

    // const [maker_status]=await con.execute(`
    //   UPDATE payment_schedule SET status='overdue',status_History='overdue' 
    //   WHERE due_date < CURRENT_DATE() AND status='pending'`);
    
    //   if(maker_status.affectedRows>0){
    //     // console.log('Status maked To overdue')
    //   }

    console.log('status marked overdue')


    
  }

  catch(err){
    console.log(`Error in TrackOverDue Installlment ${err.message}`);
  }
}



const TrackDefaulters= async(req,res)=>{

  if(!req.user) return null

  const {compId,branchId}=req.user;  
  try{


    const [result] =await con.execute(`
      SELECT ln.client_id,ln.client_name,ln.Balance,ln.client_contact,ln.security_name,ln.guarantor_name,
      ln.guarantor_contacts,ln.loan_closingDate,SUM(CASE WHEN ps.status='overdue' THEN 1 ELSE 0 END) AS overdueCounts,
       SUM(CASE WHEN ps.status='partial_paid' THEN 1 ELSE 0 END) AS partial_paymentCounts,
       SUM(CASE WHEN ps.due_date<=CURRENT_DATE() THEN 1 ELSE 0 END) AS totalDueInstallment FROM payment_schedule ps INNER JOIN loan ln ON 
       ps.loan_id=ln.loan_id WHERE  ln.branch_id=? AND ln.company_id=?
        GROUP BY ln.loan_id ORDER BY ln.id DESC `,[branchId,compId]);
      
        if(result.length ===0 ){
        return res.status(404).json({size:0,messagekey:`error.no_current_defaulters_found`})
             
        }

           const response= result.map((rs)=>{
          
          const overdueProgress= rs.totalDueInstallment >0 ?
           Math.min(100,Math.round(Number(rs.overdueCounts)/Number(rs.totalDueInstallment)*100)):0;
          return { ...rs,overdueProgress};
        }).filter((rs)=>rs.overdueProgress>0);

        return res.status(200).json(response);



  }
  catch(err){
    console.log(`Error in TrackDefaulters ${err.message} `);
    return res.status(500).json({size:1,messagekey:`error.servererror`})
  }
}


const FetchCurrentstatsInfo= async(req,res)=>{

  try{


    console.log('stats');

  }

  catch(err){
    console.log(`Error in FetchCurrentstatsInfo Controller ${err.message}`)
  }

}

const FetchMessageInfo =async (req,res)=>{
   
  try{

    console.log('message info');

  }
  catch(err){
    console.log(`Error in FetchMessageInfo ${err.message}`);
  }

}


const FetchLoanInfo= async (req,res)=>{
  try{

    console.log('Loan info');

  }

  catch(err){
    console.log(`Error in FetchLoanInfo controller ${err.message}`);
  }
}


const FetchRepaymentPerformance= async(req,res)=>{

  try{

    console.log(`repayment performance`);

  }

  catch(err){
    console.log(`Error in FetchrepaymentPerformance controller ${err.message}`);
  }

}


const HandleApproveDemandRequest= async (req,res)=>{
  if(!req.user) return null;

  const {compId,branchId}= req.user;
  const {clientId}= req.query;
  let conn;
   try{

    conn = await con.getConnection();
    await conn.beginTransaction();
    
     await conn.execute(`UPDATE demand SET status='confirmed' WHERE
       client_id= ? AND branch_id= ? AND company_id=?`,[clientId,branchId,compId]);

    await conn.commit();
       return res.status(200).json({succes:true,messagekey:`success.demand_confirmed`});

  }

   catch(err){
    if(conn) await conn.rollback();
     console.log(`Error in Handle Approve Demand controller ${err.message}`);
     return res.status(500).json({succes:false,messagekey:`error.servererror`})
   }finally{
     if(conn) await conn.release();
   }
}



const HandleRejectDemandRequest =async (req,res)=>{
  if(!req.user) return null;
  const {clientId}= req.query;
  const {compId,branchId}=req.user;

  let conn;
  try{

    conn= await con.getConnection();
    await conn.beginTransaction()

    await conn.execute(`UPDATE demand SET status='rejected' 
      WHERE client_id= ? AND branch_id= ? AND company_id=?`,[clientId,branchId,compId]);

    await conn.commit();
    
    return res.status(200).json({succes:true,messagekey:`success.demand_rejected`})

  }

  catch(err){
    if(conn) await conn.rollback();
    console.log(`Error in handleRejectDemandcontroller ${err.message}`);
    return res.status(500).json({succes:false,messagekey:`error.servererror`});
    
  } finally {
    if(conn) await conn.release();
  }
}

module.exports= {
    FindCurrentBranchBorrowers,HandleSaveLoaninfo,HandlePay,HandleLoanConfirm,
    ReturnCurrentBranchLoans,FetchBorrowerInformation,HandleSaveBorrowerInfo,
    FetchRequestedPayments,FetchFieldPayment,FetchUnpaidHistory,
    HandleReturnCurrentCashierProfile,CashierProfileUpdate,HandleRequestNewLoan,GetLoanHistory,
    MyRequest,FetchCurrentDemand,FetChOverLoanedHistory,HandleCrossSearchBorrowerRecord,
    HandleUploadCollateral,FetchCurrentstockinfo,HandleReleaseCollateral,HandleAddCashSent,
    FetchBranchCashReceipt,FetchBranchCashSentHistory,FetchBranchNotification,FetchStockNotification,
    FetchClientRecords,TrackOverDueInstallmentANDReminderBorrower,TrackDefaulters,FetchCurrentstatsInfo,FetchMessageInfo
    ,FetchLoanInfo,FetchRepaymentPerformance,HandleApproveDemandRequest,HandleRejectDemandRequest

}

