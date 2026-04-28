import 'dotenv/config'
import { PrismaClient } from '@prisma/client'
import { PrismaPg } from '@prisma/adapter-pg'
import pg from 'pg'

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL })
const adapter = new PrismaPg(pool)
const prisma = new PrismaClient({ adapter })

async function main() {
  console.log('Seeding database...')

  // Reporters
  const reporterCount = await prisma.reporter.count()
  if (reporterCount === 0) {
    await prisma.reporter.createMany({
      data: [
        { name: 'Alice Smith', locationName: 'Jakarta', availability: true },
        { name: 'Bob Jones', locationName: 'Online', availability: true },
        { name: 'Charlie Davis', locationName: 'Surabaya', availability: false },
        { name: 'Diana Prince', locationName: 'Bandung', availability: true },
      ],
    })
    console.log('Reporters seeded')
  }

  // Editors
  const editorCount = await prisma.editor.count()
  if (editorCount === 0) {
    await prisma.editor.createMany({
      data: [
        { name: 'Eve Johnson' },
        { name: 'Frank White' },
        { name: 'Grace Hopper' },
      ],
    })
    console.log('Editors seeded')
  }

  // Jobs
  const jobCount = await prisma.job.count()
  if (jobCount === 0) {
    await prisma.job.create({
      data: {
        caseName: 'State vs. Smith',
        duration: 120,
        locationType: 'physical',
        locationName: 'Jakarta',
        status: 'NEW',
      },
    })
    
    await prisma.job.create({
      data: {
        caseName: 'Johnson Divorce Hearing',
        duration: 60,
        locationType: 'remote',
        status: 'NEW',
      },
    })
    console.log('Jobs seeded')
  }

  console.log('Seeding completed.')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await pool.end()
    await prisma.$disconnect()
  })
