import { PrismaClient, UserRole, Sector, InvestmentType, Province, ProjectStatus, ODAStatus } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding CDC Data Management Platform...');

  const passwordHash = await bcrypt.hash('Admin@123', 12);

  const adminUser = await prisma.user.upsert({
    where: { email: 'admin@cdc.gov.kh' },
    update: {},
    create: {
      email: 'admin@cdc.gov.kh',
      passwordHash,
      firstName: 'Sok',
      lastName: 'Chea',
      role: UserRole.SUPER_ADMIN,
      organization: 'Council for the Development of Cambodia',
      position: 'System Administrator',
      phone: '+85512345678',
      isActive: true,
      isVerified: true,
    },
  });
  console.log(`Created admin: ${adminUser.email}`);

  const ministryUser = await prisma.user.upsert({
    where: { email: 'minister@mih.gov.kh' },
    update: {},
    create: {
      email: 'minister@mih.gov.kh',
      passwordHash,
      firstName: 'Vann',
      lastName: 'Molyvann',
      role: UserRole.MINISTRY_OFFICER,
      organization: 'Ministry of Industry and Handicraft',
      position: 'Director General',
      phone: '+85598765432',
      isActive: true,
      isVerified: true,
    },
  });
  console.log(`Created ministry officer: ${ministryUser.email}`);

  const investorUser = await prisma.user.upsert({
    where: { email: 'investor@acme.com' },
    update: {},
    create: {
      email: 'investor@acme.com',
      passwordHash,
      firstName: 'Sothy',
      lastName: 'Meas',
      role: UserRole.INVESTOR,
      organization: 'ACME Corporation',
      position: 'CEO',
      phone: '+85511223344',
      isActive: true,
      isVerified: true,
    },
  });
  console.log(`Created investor: ${investorUser.email}`);

  const analystUser = await prisma.user.upsert({
    where: { email: 'analyst@cdc.gov.kh' },
    update: {},
    create: {
      email: 'analyst@cdc.gov.kh',
      passwordHash,
      firstName: 'Rithy',
      lastName: 'Sam',
      role: UserRole.ANALYST,
      organization: 'Council for the Development of Cambodia',
      position: 'Senior Analyst',
      phone: '+85555667788',
      isActive: true,
      isVerified: true,
    },
  });
  console.log(`Created analyst: ${analystUser.email}`);

  const donorUser = await prisma.user.upsert({
    where: { email: 'donor@worldbank.org' },
    update: {},
    create: {
      email: 'donor@worldbank.org',
      passwordHash,
      firstName: 'John',
      lastName: 'Smith',
      role: UserRole.DONOR,
      organization: 'World Bank',
      position: 'Country Director',
      phone: '+85599887766',
      isActive: true,
      isVerified: true,
    },
  });
  console.log(`Created donor: ${donorUser.email}`);

  const project1 = await prisma.investmentProject.upsert({
    where: { projectId: 'INV-SEU-001' },
    update: {},
    create: {
      projectId: 'INV-SEU-001',
      titleEn: 'Sihanoukville Special Economic Zone Development',
      titleKh: 'អភិវឌ្ឍន៍តំបន់សេដ្ឋកិច្ចពិសេសព្រះសីហនុ',
      description: 'Development of a 1,000-hectare special economic zone with manufacturing facilities, logistics hub, and worker accommodations.',
      sector: Sector.INDUSTRY,
      subSector: 'Special Economic Zone',
      investmentType: InvestmentType.FOREIGN_DIRECT,
      totalInvestment: 50000000,
      capitalSource: 'China',
      province: Province.PREAH_SIHANOUK,
      district: 'Prey Nob',
      commune: 'Ream',
      address: 'National Road 4, Sihanoukville',
      status: ProjectStatus.APPROVED,
      submittedAt: new Date('2025-06-15'),
      decisionAt: new Date('2025-09-20'),
      investorId: investorUser.id,
    },
  });
  console.log(`Created investment project: ${project1.projectId}`);

  const project2 = await prisma.investmentProject.upsert({
    where: { projectId: 'INV-PNH-002' },
    update: {},
    create: {
      projectId: 'INV-PNH-002',
      titleEn: 'Phnom Penh Tech Park Phase 2',
      titleKh: 'សួនបច្ចេកវិទ្យាភ្នំពេញដំណាក់កាលទី២',
      description: 'Expansion of existing tech park with R&D centers, startup incubators, and IT training facilities.',
      sector: Sector.TECHNOLOGY,
      investmentType: InvestmentType.LOCAL_INVESTMENT,
      totalInvestment: 15000000,
      capitalSource: 'Cambodia',
      province: Province.PHNOM_PENH,
      district: 'Chamkar Mon',
      address: 'Russian Federation Boulevard',
      status: ProjectStatus.PENDING_CDC_REVIEW,
      submittedAt: new Date('2025-11-01'),
      investorId: investorUser.id,
    },
  });
  console.log(`Created investment project: ${project2.projectId}`);

  const project3 = await prisma.investmentProject.upsert({
    where: { projectId: 'INV-SRP-003' },
    update: {},
    create: {
      projectId: 'INV-SRP-003',
      titleEn: 'Battambang Agro-Processing Hub',
      titleKh: 'មជ្ឈមណ្ឌលកែច្នៃកសិផលបាត់ដំបង',
      description: 'Modern agricultural processing facility for cassava, mangoes, and cashew nuts with cold storage and export logistics.',
      sector: Sector.AGRICULTURE,
      investmentType: InvestmentType.JOINT_VENTURE,
      totalInvestment: 8500000,
      capitalSource: 'Cambodia, Japan',
      province: Province.BATTAMBANG,
      district: 'Battambang',
      status: ProjectStatus.DRAFT,
      investorId: investorUser.id,
    },
  });
  console.log(`Created investment project: ${project3.projectId}`);

  const oda1 = await prisma.oDAProject.upsert({
    where: { projectId: 'ODA-WB-001' },
    update: {},
    create: {
      projectId: 'ODA-WB-001',
      titleEn: 'Rural Infrastructure Development Program',
      titleKh: 'កម្មវិធីអភិវឌ្ឍន៍ហេដ្ឋារចនាសម្ព័ន្ធជនបទ',
      description: 'Construction and rehabilitation of rural roads, bridges, and irrigation systems across 10 provinces.',
      donorName: 'World Bank',
      donorContact: 'john.smith@worldbank.org',
      fundingAmount: 120000000,
      fundingCurrency: 'USD',
      disbursedAmount: 45000000,
      startDate: new Date('2024-01-01'),
      endDate: new Date('2028-12-31'),
      status: ODAStatus.ACTIVE,
      province: Province.KAMPONG_CHAM,
      sector: Sector.INFRASTRUCTURE,
      implementingAgency: 'Ministry of Rural Development',
      donorId: donorUser.id,
    },
  });
  console.log(`Created ODA project: ${oda1.projectId}`);

  const oda2 = await prisma.oDAProject.upsert({
    where: { projectId: 'ODA-JICA-002' },
    update: {},
    create: {
      projectId: 'ODA-JICA-002',
      titleEn: 'Clean Water Supply System - Siem Reap',
      titleKh: 'ប្រព័ន្ធផ្គត់ផ្គង់ទឹកស្អាត - សៀមរាប',
      description: 'Development of water treatment plant and distribution network serving 200,000 residents in Siem Reap province.',
      donorName: 'JICA',
      donorContact: 'jica.cambodia@jica.go.jp',
      fundingAmount: 85000000,
      fundingCurrency: 'USD',
      disbursedAmount: 20000000,
      startDate: new Date('2025-03-01'),
      endDate: new Date('2027-06-30'),
      status: ODAStatus.ACTIVE,
      province: Province.SIEM_REAP,
      sector: Sector.INFRASTRUCTURE,
      implementingAgency: 'Ministry of Water Resources and Meteorology',
      donorId: donorUser.id,
    },
  });
  console.log(`Created ODA project: ${oda2.projectId}`);

  const oda3 = await prisma.oDAProject.upsert({
    where: { projectId: 'ODA-ADB-003' },
    update: {},
    create: {
      projectId: 'ODA-ADB-003',
      titleEn: 'Technical Education and Vocational Training Enhancement',
      titleKh: 'ការពង្រឹងការអប់រំបច្ចេកទេសនិងបណ្តុះបណ្តាលវិជ្ជាជីវៈ',
      description: 'Upgrading 15 technical schools with modern equipment, curriculum development, and teacher training.',
      donorName: 'Asian Development Bank',
      donorContact: 'adb.cambodia@adb.org',
      fundingAmount: 60000000,
      fundingCurrency: 'USD',
      disbursedAmount: 5000000,
      startDate: new Date('2025-09-01'),
      endDate: new Date('2029-12-31'),
      status: ODAStatus.PROPOSED,
      province: Province.PHNOM_PENH,
      sector: Sector.EDUCATION,
      implementingAgency: 'Ministry of Education, Youth and Sport',
      donorId: donorUser.id,
    },
  });
  console.log(`Created ODA project: ${oda3.projectId}`);

  await prisma.approval.create({
    data: {
      stage: 1,
      totalStages: 4,
      action: 'SUBMIT',
      comments: 'Project submitted for processing',
      isApproved: null,
      approverId: investorUser.id,
      investmentProjectId: project1.id,
    },
  });

  await prisma.approval.create({
    data: {
      stage: 1,
      totalStages: 4,
      action: 'VALIDATE',
      comments: 'All documents verified, proceeding to ministry review',
      isApproved: true,
      approverId: adminUser.id,
      investmentProjectId: project1.id,
    },
  });

  await prisma.approval.create({
    data: {
      stage: 2,
      totalStages: 4,
      action: 'REVIEW',
      comments: 'Project aligns with industrial development policy',
      isApproved: true,
      approverId: ministryUser.id,
      investmentProjectId: project1.id,
    },
  });

  await prisma.approval.create({
    data: {
      stage: 3,
      totalStages: 4,
      action: 'REVIEW',
      comments: 'Recommended for council approval',
      isApproved: true,
      approverId: adminUser.id,
      investmentProjectId: project1.id,
    },
  });

  await prisma.approval.create({
    data: {
      stage: 4,
      totalStages: 4,
      action: 'APPROVE',
      comments: 'Project approved by the Council',
      isApproved: true,
      approverId: adminUser.id,
      investmentProjectId: project1.id,
    },
  });

  console.log('Created approval workflow records');

  console.log('\n=== Seed Complete ===');
  console.log('Login credentials (all users):');
  console.log('Password: Admin@123');
  console.log('\nAccounts:');
  console.log('  Admin:     admin@cdc.gov.kh');
  console.log('  Ministry:  minister@mih.gov.kh');
  console.log('  Investor:  investor@acme.com');
  console.log('  Analyst:   analyst@cdc.gov.kh');
  console.log('  Donor:     donor@worldbank.org');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
