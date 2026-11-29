'use client'

import Acquisitions from '@/globals/components/Acquisitions'
import Contact from '@/globals/components/Contact'
import CV from '@/globals/components/CV'
import Exhibitions from '@/globals/components/Exhibitions'
import ExhibParts from '@/globals/components/ExhibParts'

interface GlobalOnlyProps {
  globals: Record<string, any>[] | null
}

export default function GlobalOnly({ globals }: GlobalOnlyProps) {
  if (!globals || globals.length === 0) {
    return <div>No globals found.</div>
  }

  return (
    <div>
      <div className="mt-4 p-4 bg-gray-100 rounded overflow-x-auto">
        {globals.map((global, index) => (
          <div key={index} className="mt-10 mb-14">
            {global.contactDetails && typeof global.contactDetails === 'object' && (
              <Contact contactDetails={global.contactDetails} />
            )}

            {Array.isArray(global.cvEvents) && <CV cvEvents={global.cvEvents} />}

            {global.exhibYears && <Exhibitions exhibYears={global.exhibYears} />}

            {global.yearExhibPart && <ExhibParts yearExhibPart={global.yearExhibPart} />}

            {global.acquisitionEvents && (
              <Acquisitions acquisitionEvents={global.acquisitionEvents} />
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
