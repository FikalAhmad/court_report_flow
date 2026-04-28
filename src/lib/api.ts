import { createServerFn } from '@tanstack/react-start'
import { prismaClient } from './prismaClient'

// Constants for payment calculation
export const RATE_PER_MINUTE_IDR = 2000
export const EDITOR_FLAT_FEE_IDR = 50000 // Let's assume 50,000 IDR flat fee

type JobStatus = 'NEW' | 'ASSIGNED' | 'TRANSCRIBED' | 'REVIEWED' | 'COMPLETED'

// -- Jobs --
export const getJobs = createServerFn({ method: 'GET' }).handler(async () => {
  const jobs = await prismaClient.job.findMany({
    include: { reporter: true, editor: true },
    orderBy: { createdAt: 'desc' },
  })

  return jobs.map((job: any) => {
    const reporterPayout = job.duration * RATE_PER_MINUTE_IDR
    const editorPayout = EDITOR_FLAT_FEE_IDR
    return {
      ...job,
      payouts: {
        reporter: job.reporterId ? reporterPayout : 0,
        editor: job.editorId ? editorPayout : 0,
        total:
          (job.reporterId ? reporterPayout : 0) +
          (job.editorId ? editorPayout : 0),
      },
    }
  })
})

export const createJob = createServerFn({ method: 'POST' })
  .inputValidator(
    (input: {
      caseName: string
      duration: number
      locationType: string
      locationName?: string
    }) => input,
  )
  .handler(async ({ data }) => {
    return prismaClient.job.create({
      data: {
        caseName: data.caseName,
        duration: data.duration,
        locationType: data.locationType,
        locationName: data.locationName,
        status: 'NEW',
      },
    })
  })

export const updateJobStatus = createServerFn({ method: 'POST' })
  .inputValidator((input: { jobId: string; status: JobStatus }) => input)
  .handler(async ({ data }) => {
    const job = await prismaClient.job.update({
      where: { id: data.jobId },
      data: { status: data.status },
      select: {
        reporter: {
          select: {
            id: true,
            availability: true,
          },
        },
      },
    })
    // if status is completed, make reporter available again
    if (data.status === 'COMPLETED') {
      await prismaClient.reporter.update({
        where: { id: job.reporter?.id },
        data: { availability: true },
      })
    }
    return job
  })

export const assignReporter = createServerFn({ method: 'POST' })
  .inputValidator((input: { jobId: string; reporterId: string }) => input)
  .handler(async ({ data }) => {
    const job = await prismaClient.job.update({
      where: { id: data.jobId },
      include: { reporter: true },
      data: { reporterId: data.reporterId, status: 'ASSIGNED' },
    })
    await prismaClient.reporter.update({
      where: { id: data.reporterId },
      data: { availability: false },
    })
    return job
  })

export const assignEditor = createServerFn({ method: 'POST' })
  .inputValidator((input: { jobId: string; editorId: string }) => input)
  .handler(async ({ data }) => {
    return prismaClient.job.update({
      where: { id: data.jobId },
      data: { editorId: data.editorId, status: 'REVIEWED' }, // moving status forward
    })
  })

// -- Reporters --
export const getReporters = createServerFn({ method: 'GET' }).handler(
  async () => {
    return prismaClient.reporter.findMany()
  },
)

export const createReporter = createServerFn({ method: 'POST' })
  .inputValidator(
    (input: { name: string; locationName: string; availability?: boolean }) =>
      input,
  )
  .handler(async ({ data }) => {
    return prismaClient.reporter.create({ data })
  })

// -- Editors --
export const getEditors = createServerFn({ method: 'GET' }).handler(
  async () => {
    return prismaClient.editor.findMany()
  },
)

export const createEditor = createServerFn({ method: 'POST' })
  .inputValidator((input: { name: string }) => input)
  .handler(async ({ data }) => {
    return prismaClient.editor.create({ data })
  })

// -- Payout Calculation Helper --
export const calculateJobPayout = createServerFn({ method: 'GET' })
  .inputValidator((input: { jobId: string }) => input)
  .handler(async ({ data }) => {
    const job = await prismaClient.job.findUnique({ where: { id: data.jobId } })
    if (!job) throw new Error('Job not found')

    const reporterPayout = job.duration * RATE_PER_MINUTE_IDR
    const editorPayout = EDITOR_FLAT_FEE_IDR

    return {
      reporterPayout: job.reporterId ? reporterPayout : 0,
      editorPayout: job.editorId ? editorPayout : 0,
      totalPayout:
        (job.reporterId ? reporterPayout : 0) +
        (job.editorId ? editorPayout : 0),
    }
  })
