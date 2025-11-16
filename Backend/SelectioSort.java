import java.util.Arrays;

public class SelectioSort {
    public static void main(String[] args) {
        int[] arr = {4,1,6,7,8,2};
        int n = arr.length;
        for (int i = 0; i < arr.length-1; i++) {
            int min_ind = i;
            for (int j = i + 1; j < n; j++) {
                if(arr[j] < arr[min_ind]) {
                    min_ind = j;
                }
            }
            int temp = arr[min_ind];
            arr[min_ind] = arr[i];
            arr[i] = temp;
        }
        System.out.println(Arrays.toString(arr));
    }
}