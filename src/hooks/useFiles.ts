import { useInfiniteQuery } from '@tanstack/react-query';
import { filesService } from '@/api/filesService';

export const useFiles = (pageSize: number = 10) => {
  return useInfiniteQuery({
    queryKey: ['files', pageSize],
    queryFn: ({ pageParam }) => filesService.getFiles(pageSize, pageParam as string | undefined),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (lastPage) => lastPage.nextToken,
    staleTime: 2 * 60 * 1000,
  });
};

export default useFiles;

