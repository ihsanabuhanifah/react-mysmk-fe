import { Formik } from 'formik'
import React, { useEffect, useState } from 'react'
import { Select, Form } from 'semantic-ui-react'
import { getOptionsText } from '../../../utils/format'
import PanelFilterSiswa from '../../../components/PanelFilterSiswa'

const FilterUjian = ({ params, setParams, setVisible, dataMapel }) => {
	let [mp, setMp] = useState('')
	let [st, setSt] = useState('Semua')
  let [stValue, setStValue] = useState('')

  useEffect(() => {
		if (st === 'Sedang Dikerjakan') {
			setStValue('progress')
		} else if (st === 'Belum Dikerjakan') {
			setStValue('open')
		} else if (st === 'Selesai Dikerjakan') {
			setStValue('finish')
		} else if (st === 'Semua') {
			setStValue(null)
		}
	}, [st])

	const onSubmit = (values, { resetForm }) => {
		setParams((prev) => {
			return {
				...prev,
        status: stValue,
        nama_mapel: mp
			}
		})
		setVisible(false)
		resetForm()
	}

  const statusOptions = [
    { key: 'semua', text: 'Semua'},
    { key: 'progress', text: 'Sedang Dikerjakan'},
    { key: 'open', text: 'Belum Dikerjakan'},
    { key: 'finish', text: 'Selesai Dikerjakan'},
  ]

	return (
		<Formik initialValues={params} enableReinitialize onSubmit={onSubmit}>
			{({ handleSubmit, setFieldValue }) => (
				<Form onSubmit={handleSubmit}>
					<PanelFilterSiswa
						keterangan="Saring ujian berdasarkan mapel & status"
						onTutup={() => setVisible(false)}
						onReset={() => {
									setParams((prev) => ({
										...prev,
										nama_mapel: '',
										status: null,
										page: 1,
									}))
									setMp('')
									setSt('Semua')
									setVisible(false)
								}}
					>

						<div className="text-left">
							<Form.Field
								control={Select}
								options={getOptionsText(dataMapel, 'nama_mapel')}
								label={{
									children: 'Mata Pelajaran',
								}}
								onChange={(event, data) => {
									setMp(data?.value)
								}}
								placeholder="Mata Pelajaran"
								search
								value={mp}
								clearable
							/>
						</div>
						<div className="text-left">
							<Form.Field
								control={Select}
								options={getOptionsText(statusOptions, 'text')}
								label={{
									children: 'Status',
								}}
								onChange={(event, data) => {
									setSt(data?.value)
								}}
								placeholder="Status"
								search
								value={st}
								clearable
							/>
						</div>
					</PanelFilterSiswa>
				</Form>
			)}
		</Formik>
	)
}

export default FilterUjian
