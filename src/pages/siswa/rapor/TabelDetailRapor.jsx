import React from 'react'
import { Table } from 'semantic-ui-react'
import { TableLoading } from '../../../components'

const KKM = 75
const NAMA_JENIS = { pas: 'PAS', pts: 'PTS', us: 'US', harian: 'Harian', tugas: 'Tugas', projek: 'Projek' }
// 90 -> "90 menit", 120 -> "2 jam", 4320 -> "3 hari"
const formatDurasi = (menit) => {
	const m = Number(menit)
	if (!m) return '-'
	if (m >= 1440 && m % 1440 === 0) return `${m / 1440} hari`
	if (m >= 120 && m % 60 === 0) return `${m / 60} jam`
	return `${m} menit`
}
const jam = (s) => {
	const d = s ? new Date(s) : null
	return d && !isNaN(d) ? d.toLocaleString('id-ID', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : '-'
}

/** Tabel rincian nilai satu mapel (dipakai di modal detail Rapor & halaman detail). */
export default function TabelDetailRapor({ data, isLoading }) {
	return (
		<div className='overflow-x-auto'>
			<Table unstackable className='!text-sm'>
					<Table.Header>
						<Table.HeaderCell>No</Table.HeaderCell>
						<Table.HeaderCell>Jenis</Table.HeaderCell>
						<Table.HeaderCell>Durasi</Table.HeaderCell>
						<Table.HeaderCell>Jam Mulai</Table.HeaderCell>
						<Table.HeaderCell>Jam Selesai</Table.HeaderCell>
						<Table.HeaderCell>Nilai Akhir</Table.HeaderCell>
						<Table.HeaderCell>Nilai Ujian</Table.HeaderCell>
						<Table.HeaderCell>Tahun Ajaran</Table.HeaderCell>
						<Table.HeaderCell>Keterangan</Table.HeaderCell>
					</Table.Header>
					<Table.Body>
						<TableLoading count={10} isLoading={isLoading} data={data?.data} messageEmpty='Data tidak ditemukan'>
							{data?.data?.map((value, i) => {
								const skor = String(value?.exam || '').replace(/[\[\]]/g, '').split(',').map((x) => x.trim()).filter(Boolean)
								const akhir = Number(value?.exam_result)
								const essay = String(value?.keterangan || '').includes('belum diberikan point')
								return (
									<Table.Row key={i}>
										<Table.Cell className='text-gray-600'>{i + 1}</Table.Cell>
										<Table.Cell>
											<span className='whitespace-nowrap rounded-full bg-[#e8f6ee] px-2.5 py-0.5 text-xs font-semibold text-[#128043]'>
												{NAMA_JENIS[value?.jenis_ujian] || String(value?.jenis_ujian || '-').toUpperCase()}
											</span>
										</Table.Cell>
										<Table.Cell className='whitespace-nowrap'>{formatDurasi(value?.ujian?.durasi)}</Table.Cell>
										<Table.Cell className='whitespace-nowrap'>{jam(value?.jam_mulai)}</Table.Cell>
										<Table.Cell className='whitespace-nowrap'>{jam(value?.jam_selesai)}</Table.Cell>
										<Table.Cell>
											{akhir > 0 ? (
												<span className={`inline-flex min-w-[48px] justify-center rounded-lg px-2 py-1 font-bold ${akhir >= KKM ? 'bg-[#e8f6ee] text-[#128043]' : 'bg-red-50 text-red-600'}`}>
													{akhir.toLocaleString('id-ID', { maximumFractionDigits: 2 })}
												</span>
											) : (
												<span className='text-gray-500'>-</span>
											)}
										</Table.Cell>
										<Table.Cell className='whitespace-nowrap font-semibold'>
											{skor.length ? skor.map((n, k) => (
												<span key={k} className={Number(n) >= KKM ? 'text-[#128043]' : 'text-red-600'}>
													{k > 0 && <span className='mx-1 text-gray-400'>→</span>}
													{n}
												</span>
											)) : <span className='font-normal text-gray-500'>-</span>}
										</Table.Cell>
										<Table.Cell className='whitespace-nowrap'>{value?.tahun_ajaran?.nama_tahun_ajaran}</Table.Cell>
										<Table.Cell>
											{essay ? (
												<span className='whitespace-nowrap rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-semibold text-blue-700'>Essay belum dinilai guru</span>
											) : value?.keterangan ? (
												<span className='text-gray-700'>{value.keterangan}</span>
											) : (
												<span className='text-gray-500'>-</span>
											)}
										</Table.Cell>
									</Table.Row>
								)
							})}
						</TableLoading>
					</Table.Body>
				</Table>
		</div>
	)
}
