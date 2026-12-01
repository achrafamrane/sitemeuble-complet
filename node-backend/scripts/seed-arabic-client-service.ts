import { PrismaClient } from '@prisma/client';

async function main() {
  const prisma = new PrismaClient();
  try {
    const active = await prisma.clientService.findFirst({
      where: { active: true },
      orderBy: { id: 'desc' },
    });

    if (active) {
      console.log(`Updating active ClientService ID ${active.id} with Arabic values...`);
      await prisma.clientService.update({
        where: { id: active.id },
        data: {
          companyNameAr: 'عمران للأثاث',
          subtitleAr: 'الأناقة والراحة',
          experienceDescriptionAr: 'مجموعة حصرية من الأثاث الفاخر لتحويل منزلكم إلى مساحة فريدة ومريحة.',
        },
      });
      console.log('Successfully set Arabic company information!');
    }
  } catch (err: any) {
    console.error('Error:', err.message);
  } finally {
    await prisma.$disconnect();
  }
}

main();
