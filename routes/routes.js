const express=require('express')

const { Company_Registration,Login, PasswordSetting, BillingInfo} = require ('../otherController/controller')
const  companyValidation=require('../Middleware/companyreg.middleware')
const Loginvalidator=require('../Middleware/login.middleware')
const ValidatePassword = require('../Middleware/passwordvalidation.middleware')
const ValidateAgentInfo=require('../Middleware/agent.middleware')
const validateInput= require('../Middleware/companySetting.middleware')
const validatecashierRequest= require('../Middleware/cashier.middleware')
const validateSMSPackageInputs=require('../Middleware/purchaseSMS.validatation.middleware')
const ValidatechangedCompInfo= require('../Middleware/changeComp.info.middleware')
const ValidatesCashierChange=require('../Middleware/validatecashier.changes.middleware')
const validateProfileInformation= require('../Middleware/updateProfile.middleware')
const validateInfo= require('../Middleware/validate.LoanInfo')
const validatePayments= require('../Middleware/Paying.validation.middleware')
const ValidateBorrowerInfo=require('../Middleware/NewBorrower.middware')
const ValidateCashierProfileInformation=require('../Middleware/cashierProfileUpdate.middleware')
const ValidateNewLoanRequest= require('../Middleware/NewLoanRequest.middware')
const ValidateSent= require('../Middleware/AddCashSent.middleware')
const upload=require('../Middleware/upload');
const Upload= require('../Middleware/collateral.upload')
const { OverviewDash,Transaction, cashier, CompanyAdmin_info,saveSpadminsetting,
 ReturnCurrentSetting,GetCompanyAdmin,HandleReturnAdminList,HandlesaveAgent,LogAgent,CompanyCurrentSetting,
 HandleSaveCompanySettings,updateofficecharge,ReturnCompanyBranch,AddCashier,FetchCashier,FetchRepaymentInfo,FetchCUrrentLoans,
 FetchAllCompanyClient,SmsTransactionLog,currentSMS,PurchaseSMS, ChangeCompanyInfo,returncompanyCurrentInfo,changeCashierInfo,
 DeleteCashier,FetchCurrentcashierInformation,SuspendCashier,ReactivateCashier,FetchFlagedBorrowers,RejectRequest,
 RequestApproval,UpdateProfile,FetchProfileInfomation,ReturnCompanyLoans,ReturnCurrentCompany
 } = require('../MainController/Controllers')

 const { FindCurrentBranchBorrowers,HandleSaveLoaninfo,HandlePay,HandleLoanConfirm,ReturnCurrentBranchLoans,
     FetchBorrowerInformation,HandleSaveBorrowerInfo,FetchRequestedPayments,FetchFieldPayment,FetchUnpaidHistory,
     HandleReturnCurrentCashierProfile, CashierProfileUpdate,HandleRequestNewLoan,GetLoanHistory,
     FetchCurrentDemand,
     FetChOverLoanedHistory,
     HandleCrossSearchBorrowerRecord,
     HandleUploadCollateral,
     FetchCurrentstockinfo,
     HandleReleaseCollateral,
     HandleAddCashSent,
     FetchBranchCashSentHistory,
     FetchBranchCashReceipt,
     FetchClientRecords,TrackDefaulters,
     FetchCurrentstatsInfo,
     FetchMessageInfo,
     FetchLoanInfo,
     FetchRepaymentPerformance,
     HandleApproveDemandRequest,
     HandleRejectDemandRequest,
     MyRequest
    } 
     =require('../cashier_Controllers/cashier.controllers')


const { VerifyToken,VerifyRole } = require('../Middleware/VerifyToken_Role')
const validator = require('../Middleware/settingInputValidator')
const router=express.Router()

router.post('/register-company',companyValidation,Company_Registration)
router.post('/login',Loginvalidator,Login)
router.post('/Password-setting',ValidatePassword,PasswordSetting)
router.get('/dash-overview',VerifyToken,OverviewDash)
router.get('/transaction',VerifyToken,VerifyRole('superadmin'), Transaction)
router.get('/cashier',VerifyToken,VerifyRole('superadmin'),cashier)
router.get('/user-info',VerifyToken,VerifyRole('superadmin'),CompanyAdmin_info)
router.post('/save-setting',VerifyToken,VerifyRole('superadmin'),validator,saveSpadminsetting)
router.get('/current-setting',VerifyToken,VerifyRole('superadmin'),ReturnCurrentSetting);
router.get('/company-admin',VerifyToken,VerifyRole('superadmin'),GetCompanyAdmin);
router.get('/admin-list',VerifyToken,VerifyRole('superadmin'),HandleReturnAdminList);
router.post('/add-agent-data',VerifyToken,VerifyRole('superadmin'),ValidateAgentInfo,HandlesaveAgent)
router.get('/agent-info',VerifyToken,VerifyRole('superadmin'),LogAgent);
router.get('/company-Loans',VerifyToken,VerifyRole('superadmin'),ReturnCompanyLoans)
router.get('/current-company',VerifyToken,VerifyRole('superadmin'),ReturnCurrentCompany)

router.get('/company-current-setting',VerifyToken,VerifyRole('subadmin'),CompanyCurrentSetting)
router.post('/save-company-settings',VerifyToken,VerifyRole('subadmin'),validateInput,HandleSaveCompanySettings)
router.put('/Handle-toggle-on-off-office-setting',VerifyToken,VerifyRole('subadmin'),updateofficecharge)
router.get('/current-branch',VerifyToken,VerifyRole('subadmin'),ReturnCompanyBranch);
router.post('/add-cashier',VerifyToken,VerifyRole('subadmin'),validatecashierRequest,AddCashier)

router.get('/company-cashier',VerifyToken,VerifyRole('subadmin'),FetchCashier)
router.get('/billingInfo',VerifyToken,VerifyRole('subadmin'),BillingInfo)
router.get('/repayment',VerifyToken,VerifyRole('subadmin'),FetchRepaymentInfo)
router.get('/current-loans',VerifyToken,VerifyRole('subadmin'),FetchCUrrentLoans)
router.get('/clients',VerifyToken,VerifyRole('subadmin'),FetchAllCompanyClient)
router.get('/sms-transaction-log',VerifyToken,VerifyRole('subadmin'),SmsTransactionLog)
router.get('/smsinfo',VerifyToken,VerifyRole('subadmin'),currentSMS)
router.post('/purchase-sms',VerifyToken,VerifyRole('subadmin'),validateSMSPackageInputs,PurchaseSMS)
router.put('/change-company-info',VerifyToken,VerifyRole('subadmin'),ValidatechangedCompInfo,ChangeCompanyInfo)
router.get('/Get-comp-information',VerifyToken,VerifyRole('subadmin'),returncompanyCurrentInfo)
router.put('/change-cashier-info',VerifyToken,VerifyRole('subadmin'),ValidatesCashierChange,changeCashierInfo)
router.delete('/delete-cashier/:cashierId',VerifyToken,VerifyRole('subadmin'),DeleteCashier);
router.get('/current-cashier-info/:cashierId',VerifyToken,VerifyRole('subadmin'),FetchCurrentcashierInformation)
router.put('/suspend-cashier/:cashierId',VerifyToken,VerifyRole('subadmin'),SuspendCashier)
router.put('/reactivate-cashier/:cashierId',VerifyToken,VerifyRole('subadmin'),ReactivateCashier)
router.get('/client-flag',VerifyToken,VerifyRole('subadmin'),FetchFlagedBorrowers)
router.put('/reject-req/:client_name',VerifyToken,VerifyRole('subadmin'),RejectRequest)
router.put('/request-approval/:client_name',VerifyToken,VerifyRole('subadmin'),RequestApproval)
router.post('/update-profile',VerifyToken,VerifyRole('subadmin'),
upload.single('profile_photo'),validateProfileInformation,UpdateProfile)
router.get('/profile-information',VerifyToken,VerifyRole('subadmin'),FetchProfileInfomation)

router.get('/branch-borrowers',VerifyToken,VerifyRole('cashier'),FindCurrentBranchBorrowers)
router.post('/Save-Loan-info',VerifyToken,VerifyRole('cashier'),Upload.single('secPicture'),validateInfo,HandleSaveLoaninfo)
router.post('/PayLoan',VerifyToken,VerifyRole('cashier'),validatePayments,HandlePay)
router.post('/loan-confirm',VerifyToken,VerifyRole('cashier'),Upload.single('secPicture'),HandleLoanConfirm)
router.get('/branch-current-loans',VerifyToken,VerifyRole('cashier'),ReturnCurrentBranchLoans)
router.get('/fetchBorrowers',VerifyToken,VerifyRole('cashier'),FetchBorrowerInformation)
router.post('/saveBorrower-info',VerifyToken,VerifyRole('cashier'),ValidateBorrowerInfo,HandleSaveBorrowerInfo)
router.get('/Today-payments',VerifyToken,VerifyRole('cashier'),FetchRequestedPayments);
router.get('/fieldPayment',VerifyToken,VerifyRole('cashier'),FetchFieldPayment)
router.get('/unpaid-history',VerifyToken,VerifyRole('cashier'),FetchUnpaidHistory)
router.get('/profileInfo',VerifyToken,VerifyRole('cashier'),HandleReturnCurrentCashierProfile)
router.put('/cashier-profile-update',VerifyToken,VerifyRole('cashier'),upload.single('profile_photo'),ValidateCashierProfileInformation,CashierProfileUpdate)
router.get('/current-Demand',VerifyToken,VerifyRole('cashier'),FetchCurrentDemand)
router.get('/Current-OverLoaned/History',VerifyToken,VerifyRole('cashier'),FetChOverLoanedHistory)
router.post('/search-borrower-Record',VerifyToken,VerifyRole('cashier'),HandleCrossSearchBorrowerRecord);
router.post('/Upload-collateral-picture',VerifyToken,VerifyRole('cashier'),Upload.single('secPicture'),HandleUploadCollateral) 
router.get('/stock-info',VerifyToken,VerifyRole('cashier'),FetchCurrentstockinfo);
router.post('/Release-collateral/:LoanId/:collateral_name/:clientId',VerifyToken, VerifyRole('cashier'),HandleReleaseCollateral)
 router.post('/add-cash-sent',VerifyToken,VerifyRole('cashier'),ValidateSent,HandleAddCashSent);
 router.get('/get-current-branch-cash-sent',VerifyToken,VerifyRole('cashier'),FetchBranchCashSentHistory);
 router.get('/get-current-branch-cash-receipt',VerifyToken,VerifyRole('cashier'),FetchBranchCashReceipt)
 router.get('/client-records',VerifyToken,VerifyRole('cashier'),FetchClientRecords)
 router.get('/current-defaulters',VerifyToken,VerifyRole('cashier'),TrackDefaulters);

 router.get('/branch-stats-info',VerifyToken,VerifyRole('cashier'),FetchCurrentstatsInfo);
 router.get('/message-info',VerifyToken,VerifyRole('cashier'),FetchMessageInfo);
 router.get('/Loan-info',VerifyToken,VerifyRole('cashier'),FetchLoanInfo);
 router.get('/branch-repayment-perfomance',VerifyToken,VerifyRole('cashier'),FetchRepaymentPerformance);
 router.put('/approve-demand-req',VerifyToken,VerifyRole('cashier'),HandleApproveDemandRequest)
 router.put('/reject-demand-req',VerifyToken,VerifyRole('cashier'),HandleRejectDemandRequest)
 
router.post('/newLoan-request',ValidateNewLoanRequest,HandleRequestNewLoan);
router.post('/Loan-History',GetLoanHistory);
router.post('/get-myrequests',MyRequest);


module.exports=router