import { useState, useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useRouter } from 'next/router'
import { ICategory } from './../utils/Interface'
import { deleteCategory, getCategory } from '../redux/slices/categorySlice'
import { AppDispatch, RootState } from './../redux/store'
import Layout from './../components/admin/Layout'
import CreateCategoryModal from './../components/modal/CreateCategoryModal'
import Loader from './../components/general/Loader'
import Pagination from './../components/general/Pagination'
import DeleteModal from './../components/modal/DeleteModal'

const Category = () => {
  const [openDeleteModal, setOpenDeleteModal] = useState(false)
  const [openModal, setOpenModal] = useState(false)
  const [currPage, setCurrPage] = useState(1)
  const [selectedItem, setSelectedItem] = useState<Partial<ICategory>>({})
  
  // Add state for job creation form
  const [jobForm, setJobForm] = useState({
    position: '',
    category: '',
    jobLevel: '',
    employmentType: '',
    skills: ''
  })

  // Sample dropdown options
  const categories = ['IT', 'Marketing', 'Finance', 'HR', 'Sales']
  const jobLevels = ['Entry Level', 'Mid Level', 'Senior Level', 'Executive']
  const employmentTypes = ['Full-time', 'Part-time', 'Contract', 'Internship', 'Remote']

  const router = useRouter()
  const dispatch = useDispatch<AppDispatch>()
  const { alert, auth, category } = useSelector((state: RootState) => state)

  const handleClickDelete = (item: ICategory) => {
    setSelectedItem(item)
    setOpenDeleteModal(true)
  }

  const handleClickCreate = () => {
    setSelectedItem({})
    setOpenModal(true)
  }

  const handleClickUpdate = (item: ICategory) => {
    setSelectedItem(item)
    setOpenModal(true)
  }

  const handleDeleteCategory = () => {
    dispatch(deleteCategory({ id: `${selectedItem._id}`, token: `${auth.accessToken}` }))
    setOpenDeleteModal(false)
  }

  // Handle job form changes
  const handleJobFormChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target
    setJobForm({
      ...jobForm,
      [name]: value
    })
  }

  useEffect(() => {
    if (!auth.accessToken) {
      router.push('/login?r=category')
    } else {
      if (auth.user?.role !== 'admin') {
        router.push('/')
      }
    }
  }, [router, dispatch, auth])

  useEffect(() => {
    if (auth.accessToken) {
      dispatch(getCategory({ token: auth.accessToken, page: currPage }))
    }
  }, [dispatch, auth, currPage])

  return (
    <>
      <Layout title='Job Category'>
        <>
          <div className='mb-8 mt-5 flex items-center justify-between'>
            <h1 className='text-xl font-medium'>Job Category</h1>
            <button onClick={handleClickCreate} className='bg-blue-500 hover:bg-blue-600 transition-[background] text-white px-3 py-2 text-sm rounded-md'>Create Category</button>
          </div>
          
          {/* Add Job Creation Form */}
          <div className='bg-white p-6 rounded-lg shadow-md mb-8'>
            <h2 className='text-lg font-medium mb-4'>Create Job</h2>
            
            <div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
              <div>
                <label className='block text-sm font-medium text-gray-700 mb-1'>Position</label>
                <input
                  type='text'
                  name='position'
                  value={jobForm.position}
                  onChange={handleJobFormChange}
                  className='w-full p-2 border border-gray-300 rounded-md'
                  placeholder='Enter position'
                />
              </div>
              
              <div>
                <label className='block text-sm font-medium text-gray-700 mb-1'>Category</label>
                <select
                  name='category'
                  value={jobForm.category}
                  onChange={handleJobFormChange}
                  className='w-full p-2 border border-gray-300 rounded-md'
                >
                  <option value=''>- Category -</option>
                  {categories.map((cat, idx) => (
                    <option key={idx} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>
              
              <div>
                <label className='block text-sm font-medium text-gray-700 mb-1'>Job Level</label>
                <select
                  name='jobLevel'
                  value={jobForm.jobLevel}
                  onChange={handleJobFormChange}
                  className='w-full p-2 border border-gray-300 rounded-md'
                >
                  <option value=''>- Job Level -</option>
                  {jobLevels.map((level, idx) => (
                    <option key={idx} value={level}>{level}</option>
                  ))}
                </select>
              </div>
              
              <div>
                <label className='block text-sm font-medium text-gray-700 mb-1'>Employment Type</label>
                <select
                  name='employmentType'
                  value={jobForm.employmentType}
                  onChange={handleJobFormChange}
                  className='w-full p-2 border border-gray-300 rounded-md'
                >
                  <option value=''>- Employment Type -</option>
                  {employmentTypes.map((type, idx) => (
                    <option key={idx} value={type}>{type}</option>
                  ))}
                </select>
              </div>
              
              <div className='md:col-span-2'>
                <label className='block text-sm font-medium text-gray-700 mb-1'>Skills Required (Separate with comma)</label>
                <input
                  type='text'
                  name='skills'
                  value={jobForm.skills}
                  onChange={handleJobFormChange}
                  className='w-full p-2 border border-gray-300 rounded-md'
                  placeholder='e.g. JavaScript, React, Node.js'
                />
              </div>
            </div>
            
            <button className='mt-4 bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-md'>
              Create Job
            </button>
          </div>
          
          {/* Existing Category Table */}
          {
            alert.loading
            ? <Loader size='xl' />
            : (
              <>
                {
                  category.data.length === 0
                  ? (
                    <div className='bg-red-500 text-white text-center py-3 rounded-md'>There's no category data found.</div>
                  )
                  : (
                    <>
                      <div className='overflow-x-auto'>
                        <table className='w-full'>
                          <thead>
                            <tr className='text-sm bg-[#504ED7] text-white'>
                              <th className='p-3'>No</th>
                              <th>Category</th>
                              <th>Action</th>
                            </tr>
                          </thead>
                          <tbody>
                            {
                              category.data.map((item, idx) => (
                                <tr key={item._id} className='text-center bg-[#F9F9FF] text-sm'>
                                  <td className='p-3'>{idx + 1}</td>
                                  <td>{item.name}</td>
                                  <td>
                                    <button onClick={() => handleClickUpdate(item)} className='bg-orange-400 hover:bg-orange-500 transition-[background] rounded-md text-white px-2 py-1 text-xs'>Update</button>
                                    <button onClick={() => handleClickDelete(item)} className='bg-red-500 text-white hover:bg-red-600 transiiton-[background] rounded-md px-2 py-1 text-xs ml-5'>Delete</button>
                                  </td>
                                </tr>
                              ))
                            }
                          </tbody>
                        </table>
                      </div>

                      {
                        category.totalPage > 1 &&
                        <Pagination
                          currPage={currPage}
                          setCurrPage={setCurrPage}
                          totalPage={category.totalPage}
                        />
                      }
                    </>
                  )
                }
              </>
            )
          }
        </>
      </Layout>

      <DeleteModal
        openModal={openDeleteModal}
        setOpenModal={setOpenDeleteModal}
        text='category'
        onSuccess={handleDeleteCategory}
      />

      <CreateCategoryModal
        openModal={openModal}
        setOpenModal={setOpenModal}
        selectedItem={selectedItem as ICategory}
      />
    </>
  )
}

export default Category