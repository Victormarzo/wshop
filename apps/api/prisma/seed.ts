import { PrismaClient, ActivityType } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  await prisma.enrollment.deleteMany({});
  await prisma.activity.deleteMany({});
  await prisma.event.deleteMany({});
  await prisma.session.deleteMany({});
  await prisma.user.deleteMany({});

  const event = await prisma.event.create({
    data: {
      title: 'Jornada Farmacêutica 2026',
      description:
        'O maior encontro acadêmico e profissional de farmácia do estado. Três dias de imersão em palestras, oficinas práticas e visitas técnicas a referências do setor.',
      startDate: new Date('2026-09-10T08:00:00-03:00'),
      endDate: new Date('2026-09-12T18:00:00-03:00'),
      location: 'Universidade Federal — Campus Saúde, Auditório Central',
      imageUrl: null,
    },
  });

  await prisma.activity.createMany({
    data: [
      {
        eventId: event.id,
        title: 'Farmacologia Clínica Aplicada',
        description:
          'Abordagem prática das interações medicamentosas mais prevalentes na clínica médica contemporânea.',
        type: ActivityType.PALESTRA,
        capacity: 120,
        startTime: new Date('2026-09-10T09:00:00-03:00'),
        endTime: new Date('2026-09-10T10:30:00-03:00'),
        location: 'Auditório Central',
      },
      {
        eventId: event.id,
        title: 'Inovações em Biotecnologia Farmacêutica',
        description:
          'Panorama dos avanços recentes em biofármacos, terapias gênicas e medicina de precisão.',
        type: ActivityType.PALESTRA,
        capacity: 120,
        startTime: new Date('2026-09-11T09:00:00-03:00'),
        endTime: new Date('2026-09-11T10:30:00-03:00'),
        location: 'Auditório Central',
      },
      {
        eventId: event.id,
        title: 'Manipulação de Formas Farmacêuticas Sólidas',
        description:
          'Prática supervisionada de compressão e encapsulamento com equipamentos de bancada.',
        type: ActivityType.OFICINA,
        capacity: 20,
        startTime: new Date('2026-09-10T14:00:00-03:00'),
        endTime: new Date('2026-09-10T17:00:00-03:00'),
        location: 'Laboratório de Tecnologia Farmacêutica — Bloco B',
      },
      {
        eventId: event.id,
        title: 'Análise e Interpretação de Prescrições',
        description:
          'Identificação de erros de prescrição e conduta farmacêutica em casos clínicos reais.',
        type: ActivityType.OFICINA,
        capacity: 25,
        startTime: new Date('2026-09-11T14:00:00-03:00'),
        endTime: new Date('2026-09-11T17:00:00-03:00'),
        location: 'Sala de Habilidades — Bloco C',
      },
      {
        eventId: event.id,
        title: 'Visita à Farmácia Hospitalar — HU',
        description:
          'Tour guiado pela central de misturas intravenosas, farmacotécnica e gestão de estoque do Hospital Universitário.',
        type: ActivityType.VISITA_TECNICA,
        capacity: 15,
        startTime: new Date('2026-09-12T08:30:00-03:00'),
        endTime: new Date('2026-09-12T11:30:00-03:00'),
        location: 'Hospital Universitário — Farmácia Central',
      },
      {
        eventId: event.id,
        title: 'Visita à Indústria Farmacêutica — NovaPharma',
        description:
          'Conhecimento das linhas de produção de sólidos e líquidos, controle de qualidade e boas práticas de fabricação.',
        type: ActivityType.VISITA_TECNICA,
        capacity: 15,
        startTime: new Date('2026-09-12T13:00:00-03:00'),
        endTime: new Date('2026-09-12T16:30:00-03:00'),
        location: 'NovaPharma Indústria — Distrito Industrial',
      },
    ],
  });

  const hashedPassword = await bcrypt.hash('senha123', 10);
  await prisma.user.create({
    data: { email: 'participante@jornada.com', password: hashedPassword },
  });
  await prisma.user.create({
    data: { email: 'admin@jornada.com', password: hashedPassword, isAdmin: true },
  });

  console.log(`✓ Evento: ${event.title}`);
  console.log('✓ Atividades: 2 palestras, 2 oficinas, 2 visitas técnicas');
  console.log('✓ Usuário de teste: participante@jornada.com / senha123');
  console.log('✓ Admin: admin@jornada.com / senha123');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
