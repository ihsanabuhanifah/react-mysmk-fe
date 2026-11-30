import React from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import LayoutSiswa from '../../../module/layoutSiswa'
import { useGetHasilBelajarDetail } from '../../../api/siswa/hasil_belajar'
import { IoArrowBackOutline } from 'react-icons/io5'
import TabelDetailRapor from './TabelDetailRapor'
import LoadingKonten from '../../../components/LoadingKonten'

export default function RaporDetail() {
	const { id_mapel, ta_id } = useParams()
	const navigate = useNavigate()

	const { data, isLoading } = useGetHasilBelajarDetail(id_mapel, ta_id)

	if(isLoading) {
		return (
			<LayoutSiswa title="Rapor">
				<LoadingKonten />
			</LayoutSiswa>
		)
	}

	return (
		<LayoutSiswa title={`Hasil Belajar ${data?.data[0] ? data?.data[0].mapel?.nama_mapel : ''}`}>
			<div className="w-full">
				<button onClick={() => navigate('/siswa/rapor')} className='mb-4 flex items-center gap-2 rounded-xl border border-[#a3dbb9] bg-[#e8f6ee] px-3 py-2 text-sm font-semibold text-[#128043] hover:bg-[#d1eedd]'>
					<IoArrowBackOutline size={20} />
					<span>Kembali ke Rapor</span>
				</button>
				<TabelDetailRapor data={data} isLoading={isLoading} />
			</div>
		</LayoutSiswa>
	)
}
