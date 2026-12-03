import { Button, Checkbox, Grid, GridCol, Popover, Text } from '@mantine/core';
import { IconSort09 } from '@tabler/icons-react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { dataSort } from '~/shared/constants/menu.constants';

export function SortFilter() {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const s = new URLSearchParams(params);
  const valueSort = params.getAll('sort') || [];

  return (
    <Popover width={250} position='bottom' arrowSize={10} withArrow shadow='lg'>
      <Popover.Target>
        <Button
          variant='outline'
          className='border-1 border-mainColor text-mainColor hover:bg-mainColor/10 hover:text-mainColor'
          leftSection={<IconSort09 size={16} />}
          w={'max-content'}
        >
          Sắp xếp
        </Button>
      </Popover.Target>
      <Popover.Dropdown>
        <Grid>
          <GridCol span={12}>
            <Text size='lg' className='font-bold'>
              Lọc theo
            </Text>
          </GridCol>

          <GridCol span={12}>
            <Grid>
              {dataSort.map(sort => (
                <GridCol span={12} key={sort.tag}>
                  <Checkbox
                    checked={valueSort?.includes(sort.tag)}
                    disabled={
                      (sort.tag === 'price-asc' && valueSort.includes('price-desc')) ||
                      (sort.tag === 'price-desc' && valueSort.includes('price-asc')) ||
                      (sort.tag === 'name-asc' && valueSort.includes('name-desc')) ||
                      (sort.tag === 'name-desc' && valueSort.includes('name-asc')) ||
                      (sort.tag === 'updatedAt-desc' && valueSort.includes('updatedAt-asc')) ||
                      (sort.tag === 'best-seller' && valueSort.includes('updatedAt-asc')) ||
                      (sort.tag === 'updatedAt-asc' && valueSort.includes('updatedAt-desc')) ||
                      (sort.tag === 'best-seller' && valueSort.includes('updatedAt-desc')) ||
                      (sort.tag === 'updatedAt-asc' && valueSort.includes('best-seller')) ||
                      (sort.tag === 'updatedAt-desc' && valueSort.includes('best-seller'))
                    }
                    key={sort.tag}
                    label={sort.name}
                    value={sort.tag}
                    onChange={event => {
                      if (event.target.checked) {
                        s.append('sort', sort.tag);
                      } else {
                        s.delete('sort', sort.tag);
                      }
                      router.push(`${pathname}?${s.toString()}`, { scroll: false });
                    }}
                  />
                </GridCol>
              ))}
            </Grid>
          </GridCol>

          <GridCol span={12}>
            <Button
              children={'Hủy lọc'}
              variant='danger'
              disabled={!Boolean(params.getAll('sort'))}
              fullWidth
              onClick={() => {
                s.delete('sort');
                router.push(`${pathname}?${s.toString()}`, { scroll: false });
              }}
            />
          </GridCol>
        </Grid>
      </Popover.Dropdown>
    </Popover>
  );
}
